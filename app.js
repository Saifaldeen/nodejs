// Demonstrates how to run a repeated task with setInterval.
// The interval can be stopped by a counter or by a setTimeout.

// Tracks the number of interval steps that have been executed.
let setCounter = 0;

// Returns a random integer between the inclusive minimum and maximum values.
const getRandomInt = (min = 1000, max = 3000) => {

    return Math.floor(Math.random() * (max - min + 1)) + min;
}


function setIntervalCounter() {

    // Choose a random duration after which the interval could be stopped.
    let setTimeExit = getRandomInt(3000, 4001);
    console.log(`Time exit set to: ${setTimeExit}`);

    let interval = setInterval(() => {

        console.log(`Step ${setCounter} to go.`);

        // Stop the interval once the counter reaches 5.
        if (setCounter === 5) clearInterval(interval);
        setCounter++;

        // Alternative: stop the interval after setTimeExit milliseconds.
        // setTimeout(() => { clearInterval(interval); }, setTimeExit);

        // When using counter-based stopping, the interval may use setTimeExit.
        // When using setTimeout-based stopping, use a fixed interval duration
        // for predictability instead of reusing setTimeExit.
    }, 2000)

}

setIntervalCounter();

