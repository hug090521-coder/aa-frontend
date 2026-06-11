import { convertSecondToMinutes } from "@/utils/formatTime";
import { HOLD_STATUS } from "../constant/call";
import { useEffect, useRef, useState } from "react";

type Props = {
  className?: string;
  holdStatus?: "hold" | "unhold";
  holdDuration?: number;
};

function HoldTime({ className, holdStatus, holdDuration }: Props) {
  const [currentDuration, setCurrentDuration] = useState(holdDuration);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setCurrentDuration(holdDuration);
  }, [holdDuration]);

  useEffect(() => {
    // Nếu trạng thái là "hold", bắt đầu hoặc tiếp tục đếm
    if (holdStatus === HOLD_STATUS.CHANNEL_HOLD) {
      if (!intervalRef.current) {
        intervalRef.current = setInterval(() => {
          setCurrentDuration((prev = 0) => prev + 1);
        }, 1000);
      }
    }

    // Nếu trạng thái là "unhold" hoặc null, dừng đếm
    if (holdStatus !== HOLD_STATUS.CHANNEL_HOLD && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Dọn dẹp khi component bị unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [holdStatus]);

  return (
    <span className={className}>
      {holdStatus ? convertSecondToMinutes(currentDuration) : "00:00"}
    </span>
  );
}

export default HoldTime;
