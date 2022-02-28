import React, { useEffect, useRef } from "react";
import { subscribeTime } from "src/api/socket";
import { useAppSelector } from "src/app/hooks";
import { ActiveSubscription, socketState } from "src/features/socket/slice";
var worker = new Worker(window.location.origin + "/worker.js");

interface Props {}

const timeStarter = (TimeDomRef: React.RefObject<HTMLDivElement>) => {
  // sharedWorker.
  worker.postMessage(["_START_TIME"]);
  worker.onmessage = (e) => {
    const CurrentTimeDomRef = TimeDomRef.current;
    if (e.data[0] === "_TIME_SET" && CurrentTimeDomRef) {
      CurrentTimeDomRef.textContent = e.data[1];
    }
  };
};

const Clock = (props: Props) => {
  const SocketState = useAppSelector(socketState);
  const ActiveSubscriptions = useAppSelector(ActiveSubscription);

  const TimeDomRef = useRef < HTMLDivElement > null;
  useEffect(() => {
    timeStarter(TimeDomRef);
  });
  useEffect(() => {
    SocketState &&
      !ActiveSubscriptions.includes("Time") &&
      subscribeTime(worker);
  }, [SocketState]);
  return (
    <>
      <div ref={TimeDomRef} id="clock" className="text-11">
        <p>00:00:00</p>
      </div>
    </>
  );
};

export default Clock;
