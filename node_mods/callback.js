import { createHash, randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { createServer } from "node:http";

const clientId = process.env.GOOGLE_CLIENT_ID;

if (!clientId) {
    throw new Error("Set GOOGLE_CLIENT_ID to your Google OAuth desktop client ID.");
}

function openBrowser(url) {
    const [command, args] = process.platform === "win32"
        ? ["rundll32", ["url.dll,FileProtocolHandler", url]]
        : process.platform === "darwin"
            ? ["open", [url]]
            : ["xdg-open", [url]];

    return new Promise((resolve, reject) => {
        const browser = spawn(command, args, { detached: true, stdio: "ignore" });
        browser.once("error", reject);
        browser.once("spawn", () => {
            browser.unref();
            resolve();
        });
    });
}

function waitForAuthorizationCode(server, expectedState) {
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            cleanup();
            reject(new Error("Timed out waiting for Google sign-in."));
        }, 180_000);

        function cleanup() {
            clearTimeout(timeout);
            server.off("request", handleRequest);
        }

        function handleRequest(request, response) {
            let callbackUrl;
            try {
                callbackUrl = new URL(request.url, "http://127.0.0.1");
            } catch {
                response.writeHead(400).end("Invalid callback URL.");
                return;
            }

            if (callbackUrl.pathname !== "/oauth2/callback") {
                response.writeHead(404).end("Not found.");
                return;
            }

            if (callbackUrl.searchParams.get("state") !== expectedState) {
                response.writeHead(400).end("Invalid sign-in state.");
                return;
            }

            const error = callbackUrl.searchParams.get("error");
            if (error) {
                response.writeHead(400).end("Google sign-in was not completed.");
                cleanup();
                reject(new Error(`Google sign-in failed: ${error}`));
                return;
            }

            const code = callbackUrl.searchParams.get("code");
            if (!code) {
                response.writeHead(400).end("Google did not return an authorization code.");
                cleanup();
                reject(new Error("Google did not return an authorization code."));
                return;
            }

            response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
            response.end("<h1>Sign-in complete</h1><p>You can return to the console.</p>");
            cleanup();
            resolve(code);
        }

        server.on("request", handleRequest);
    });
}

async function exchangeCode(code, redirectUri, codeVerifier) {
    const response = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            client_id: clientId,
            code,
            code_verifier: codeVerifier,
            grant_type: "authorization_code",
            redirect_uri: redirectUri,
        }),
    });
    const result = await response.json();

    if (!response.ok) {
        throw new Error(`Google token exchange failed: ${result.error_description ?? result.error ?? response.status}`);
    }

    return result.access_token;
}

async function getAccountEmail(accessToken) {
    const response = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    const result = await response.json();

    if (!response.ok) {
        throw new Error(`Could not get the Google account email: ${result.error_description ?? response.status}`);
    }

    return result.email;
}

async function loginWithGoogle() {
    const server = createServer();
    await new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
    });

    const address = server.address();
    if (!address || typeof address === "string") {
        throw new Error("Could not start the local OAuth callback server.");
    }

    const redirectUri = `http://127.0.0.1:${address.port}/oauth2/callback`;
    const state = randomBytes(32).toString("hex");
    const codeVerifier = randomBytes(32).toString("base64url");
    const codeChallenge = createHash("sha256").update(codeVerifier).digest("base64url");
    const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorizationUrl.search = new URLSearchParams({
        client_id: clientId,
        code_challenge: codeChallenge,
        code_challenge_method: "S256",
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "openid email profile",
        state,
        prompt: "select_account",
    }).toString();

    try {
        const codePromise = waitForAuthorizationCode(server, state);
        await openBrowser(authorizationUrl.toString());
        const code = await codePromise;

        console.log("Authorization code:", code);
        const accessToken = await exchangeCode(code, redirectUri, codeVerifier);
        const email = await getAccountEmail(accessToken);
        console.log("Signed in as:", email);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
}

loginWithGoogle().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
