import { formatMilliSeconds } from "@/utils/formatTime";
import { useEffect, useRef, useState } from "react";

type DurationCellProps = {
  pauseTime?: boolean;
  startTime: number;
  holdDuration?: number;
  className?: string;
};

function DurationCell({
  startTime,
  pauseTime = false,
  holdDuration = 0,
  className,
}: DurationCellProps) {
  const [elapsed, setElapsed] = useState<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastResumeTimeRef = useRef<number>(startTime);
  const accumulatedElapsedRef = useRef<number>(0);


  useEffect(() => {
    if (!pauseTime) {
      // Resume: ghi lại thời điểm tiếp tục
      lastResumeTimeRef.current = Date.now();

      intervalRef.current = setInterval(() => {
        const now = Date.now();
        const delta = now - lastResumeTimeRef.current;
        setElapsed(accumulatedElapsedRef.current + delta);
      }, 1000);
    } else {
      // Pause: cộng dồn thời gian đã trôi qua
      if (intervalRef.current) clearInterval(intervalRef.current);
      const now = Date.now();
      const delta = now - lastResumeTimeRef.current;
      accumulatedElapsedRef.current += delta;
      setElapsed(accumulatedElapsedRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [pauseTime]);

  // Khởi tạo lại khi startTime thay đổi
  useEffect(() => {
    if (startTime === 0) {
      accumulatedElapsedRef.current = 0;
      setElapsed(0);
      return;
    }

    const holdMs = holdDuration * 1000;
    const initialElapsed = Date.now() - startTime - holdMs;

    accumulatedElapsedRef.current = Math.max(0, initialElapsed);
    setElapsed(accumulatedElapsedRef.current);

    if (!pauseTime) {
      lastResumeTimeRef.current = Date.now();
    }
  }, [startTime, holdDuration]);

  return (
    <span className={className}>{formatMilliSeconds(elapsed, "mm:ss")}</span>
  );
}

export default DurationCell;
