//Global variables
var frame_id_Time = undefined;
var terminate = false;
var requestedFunctionAsACalculator;

//Listner
self.addEventListener("message", function (e) {
  if (e.data[0] === "_START_TIME") {
    startTime();
  } else if (e.data[0] === "_UPDATE_TIME") {
    stopTime();
    setTimeout(() => {
      updateTime(e.data[1]);
    }, 30);
  }
});

// Handler functions
twoDigit = (i) => {
  // Make zero before number
  return i < 10 ? `0${i}` : i;
};

// !!!!!!!!!!!!!!!!!!!!!! non InterVal or TimOut way using browser Process !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

//Start calculate timer
startTime = () => {
  //Start from system
  requestedFunctionAsACalculator = timeCalculator(); //make it uniq
  frame_id_Time = requestAnimationFrame(() => requestedFunctionAsACalculator); // id for cancel later
};

//Update calculate timer
updateTime = (lsRawDate) => {
  //Update from ls
  console.warn("updated");
  terminate = false;
  id_Time = true;
  frame_id_Time = requestAnimationFrame(() =>
    timeCalculator(lsRawDate, new Date(lsRawDate).getSeconds())
  );
};

//Stop calculate timer
stopTime = () => {
  terminate = true;
  cancelAnimationFrame(frame_id_Time);
  frame_id_Time = null;
  requestedFunctionAsACalculator = null;
};

// Recursive timer
var timeCalculator = (lsRawDate, lsTime = null, asyncCLK) => {
  //construct vars
  let date = new Date();
  let nowAsyncCLK = date.getSeconds();
  let minutes = date.getMinutes();
  let hours = date.getHours();
  //Check if one second late
  let setAsyncCLK = asyncCLK === nowAsyncCLK ? asyncCLK : nowAsyncCLK;

  if (asyncCLK !== nowAsyncCLK) {
    // if 1 second late
    // console.warn({ asyncCLK, lsTime });
    //Calculate
    let s = twoDigit(typeof lsTime === "number" ? lsTime : nowAsyncCLK);
    let m = twoDigit(
      typeof lsTime === "number" ? new Date(lsRawDate).getMinutes() : minutes
    );
    let h = twoDigit(
      typeof lsTime === "number" ? new Date(lsRawDate).getHours() : hours
    );

    // Post to Dom
    self.postMessage(["_TIME_SET", `${h}:${m}:${s}`]);

    // Counter LS Secound
    if (typeof lsTime === "number") {
      h = parseInt(h);
      m = parseInt(m);

      //In Case socket disconnect or delay h++
      h = m === 59 && lsTime === 59 ? (h + 1 === 60 ? 0 : h + 1) : h;
      //In Case socket disconnect or delay m++
      m = lsTime === 59 ? (m + 1 === 60 ? 0 : m + 1) : m;

      //In Case socket disconnect or delay s++
      lsTime++;
      lsTime = lsTime === 60 ? 0 : lsTime;
      // perpare lsRawDate for next loop
      lsRawDateString = String(lsRawDate).split(" ")[0];
      lsRawDate = `${lsRawDateString} ${h}:${m}:${s}`;
    }
  }

  // In Case Update had to terminate
  if (terminate) {
    console.warn("terminated");
    cancelAnimationFrame(frame_id_Time);
    cancelAnimationFrame(timeCalculator);
    return null;
  } else {
    // Recursive One More Second !!
    requestAnimationFrame(() => timeCalculator(lsRawDate, lsTime, setAsyncCLK));
  }
};

// !!!!!!!!!!!!!!!!!!!!!! End :) !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
