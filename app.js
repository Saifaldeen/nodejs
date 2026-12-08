// SetIntervalCounter function to way that can use and repeat task over time
//Use setCounter variable to control exit the interval
//Or Can use setTimeOut to set time to exit the interval


let setCounter = 0;
//This function generate random int from 1000 to 3000 
const getRandomInt = (min = 1000, max = 3000) => {

    return Math.floor(Math.random() * (max - min + 1)) + min;
}


function setIntervalCounter() {

    let setTimeExit = getRandomInt(3000, 4001);
    console.log(`Time exit set to: ${setTimeExit}`);

    let interval = setInterval(() => {

        console.log(`Step ${setCounter} to go.`);
        // if(setCounter === 5) clearInterval(interval); // this is only if wanted to exit interval with counter set.
        setCounter++;

        setTimeout(() => { clearInterval(interval) }, setTimeExit); // this set to exit the interval with timeout
    }, 1000)

}

setIntervalCounter();

