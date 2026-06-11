import type { HoldTime } from "@/entities/Call/types";

// Tính tổng thời gian đã hold
export const getHoldDuration = (holdTimes: HoldTime[]) => {
    return holdTimes
        .filter(holdTime => !!holdTime.end)
        .reduce<number>((acc, holdTime) => {
            const end = holdTime.end || Date.now();
            acc += ((end - holdTime.start) / 1000);
            return acc;
        }, 0);
}

// Tính tổng thời gian đang hold
export const getHoldingDuration = (holdTimes: HoldTime[]): number => {
    if (holdTimes.length === 0) {
        return 0;
    }
    const holdTimeLast = holdTimes.at(-1);
    if (!holdTimeLast || holdTimeLast?.end) {
        return 0;
    }
    return (Date.now() - holdTimeLast.start) / 1000;
}

export const getHoldTotal = (holdTimes: HoldTime[]) => {
    return holdTimes.filter(holdTime => !!holdTime.end).length;
}