// SetInterval function to way to can use to repeat task over time
//Use setTOut variable way to control exit the interval


let setCounter = 0;
let setExitTime = 0;
//This function generate random int from 1000 to 3000 
function getRandomInt(min = 1000, max = 3000) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}


function setIntervalCounter() {

    let interval = setInterval(() => {

        setExitTime = getRandomInt();
        console.log(`Step ${setCounter} to go.`);
        
        console.log(`Time set: ${setExitTime}`);
        if (setCounter === 5) clearInterval(interval);
        setCounter++;

    }, 2000)

}

setIntervalCounter();

