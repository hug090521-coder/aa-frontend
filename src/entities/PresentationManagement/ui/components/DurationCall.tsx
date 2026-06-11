import { HOLD_STATUS } from "@/entities/SeatingManagement/constant/call";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/utils/formatTime";
import { useState, useEffect, useCallback, memo, startTransition } from "react";

export type HoldTime = {
  start: number; // thời gian khi bấm hold (ms timestamp)
  end?: number | null; // thời gian khi bấm unhold (ms timestamp)
};

interface DurationCallProps {
  start?: number; // thời gian bắt đầu cuộc gọi (ms timestamp)
  holdStatus?: "hold" | "unhold";
  holdTimes?: HoldTime[]; // mảng các khoảng hold/unhold
  className?: string;
  end?: number; // thời gian kết thúc cuộc gội (ms timestamp)
  state: "in-call" | "end-call";
}

const DurationCall: React.FC<DurationCallProps> = ({
  start,
  holdStatus = "unhold",
  holdTimes = [],
  className,
  end,
  state,
}) => {
  // console.table({state, start, holdStatus, holdTimes, end});
  const [talkTime, setTalkTime] = useState(0);

  const computeHoldDuration = useCallback(
    (now = Date.now()): number => {
      if (!holdTimes) return 0;
      let total = 0;
      // const now = Date.now();
      for (const t of holdTimes) {
        if (t.end) {
          // trường hợp đang hold thì end-call
          const usedEnd = Math.min(t.end, now);
          total += usedEnd - t.start;
        } else {
          // nếu đang hold hiện tại, tính thêm khoảng hold đến bây giờ
          total += now - t.start;
        }
      }
      return total;
    },
    [holdTimes]
  );

  useEffect(() => {
    if (!start) {
      setTalkTime(0);
      return;
    }

    const tick = () => {
      const now = state === "end-call" ? end! : Date.now();
      const holdMs = computeHoldDuration(now);
      const elapsed = now - start - holdMs;
      startTransition(() => {
        setTalkTime(elapsed > 0 ? elapsed : 0);
      });
    };

    // tính ngay lần đầu
    tick();

    // tạo interval mỗi giây
    if (state === "in-call") {
      const timer = setInterval(tick, 1000);
      return () => {
        clearInterval(timer);
      };
    }
  }, [start, computeHoldDuration, holdStatus, state, end]);

  const formatted = formatDuration(talkTime);

  return (
    <p
      className={cn(
        className,
        (state === "end-call" || holdStatus === HOLD_STATUS.CHANNEL_HOLD) &&
          "text-[#71717A]"
      )}
    >
      {formatted}
    </p>
  );
};

export default memo(DurationCall);
