import type { TimeFrame, TimeSpeech, WarningLabel } from "@/entities/Call/types";
import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";
import { memo, useCallback } from "react";
import { IoCaretDownSharp, IoCaretUpSharp } from "react-icons/io5";

interface Props {
    duration: number
    timeSpeech: TimeSpeech
    warningLabel: WarningLabel[]
    startTime: Date | null
}


function WarningLabelCallVisualize({
    duration,
    timeSpeech,
    warningLabel,
    startTime,
}: Props
) {

    const findWarningLabelAtTime = useCallback((timeSpeech: TimeSpeech, timeAt: number): string => {
        const inRange = (ranges: TimeFrame[]): boolean =>
            ranges.some(({ start, end }) => timeAt >= start && timeAt <= end);

        if (inRange(timeSpeech.customer)) return "customer";
        if (inRange(timeSpeech.agent)) return "agent";
        // if (inRange(timeSpeech.silenceTimes)) return "silenceTimes";
        return "none";
    }, []);



    const render = () => {
        if (!warningLabel || !startTime) return null;

        return warningLabel.map(warning => {
            if (!warning?.segmentStart) {
                return <></>;
            }

            const segmentStart = warning.segmentStart;
            const posXPercent = segmentStart / duration;
            const channel = findWarningLabelAtTime(timeSpeech, segmentStart);

            return <WarningLabel
                label={warning.name}
                posXPercent={posXPercent}
                channel={channel}
            />
        })
    }



    return (
        <>
            {render()}
        </>
    );
}

const WarningLabel = ({
    label,
    posXPercent,
    channel
}: {
    label: string,
    posXPercent: number,
    channel: string,
}) => {
    return (
        <div
            style={{
                left: `calc(${posXPercent} * (100% - 7rem))`,       // 7rem: Trừ width của label
                transform: "translateX(50%)",
                ...(channel === "agent" && { top: '4px' }),
                ...(channel === "customer" && { bottom: '-86px' }),
            }}
            className="absolute top-1 flex items-center justify-center ">
            <div className="relative">
                <div className="bg-white rounded-sm border border-gray-300 py-0.5 px-1.5 flex items-center gap-1 ">
                    <AlertTriangle className="w-3 h-3 text-red-500 flex-shrink-0" />
                    <span className="text-black font-medium text-[10px] text-nowrap">
                        {label}
                    </span>
                </div>
                <div className={cn("absolute transform -translate-x-1/2 left-1/2",
                    channel === "agent" && "-bottom-[9px]",
                    channel === "customer" && "-top-[9px]"
                )}>
                    {channel === "agent"
                        ? <IoCaretDownSharp className="text-black w-2.5" />
                        : <IoCaretUpSharp className="text-black w-2.5" />
                    }
                </div>
            </div>
        </div>
    )
}

export default memo(WarningLabelCallVisualize);
