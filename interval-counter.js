// Runs an interval a fixed number of times, then clears it.
function runCounter(maxSteps = 5, intervalTime = 1000) {
    let step = 0;

    const interval = setInterval(() => {
        step++;
        console.log(`Step ${step} of ${maxSteps}`);

        if (step >= maxSteps) {
            clearInterval(interval);
        }
    }, intervalTime);
}

runCounter();
