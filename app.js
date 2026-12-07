let setOut = 0;
function setIntervalCounter() {
    let interval = setInterval(() => {
        console.log(`Step ${setOut} to go`);
        if (setOut === 5) clearInterval(interval);
        setOut++;
    
    }, 2000)

}

setIntervalCounter();

