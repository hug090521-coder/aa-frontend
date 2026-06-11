import { SENTIMENT_LABEL } from "@/components/cm-working/transcriptions/types";
import { type SentimentLabel } from "@/entities/Call/types";
import { cn } from "@/lib/utils";
import { useMemo } from "react";
import { BsEmojiNeutral } from "react-icons/bs";
import { TbMoodAngry, TbMoodSmile } from "react-icons/tb";

type Props = {
    label?: SentimentLabel;
    score?: number;
    type: "sentiment" | "emotion";
};

export const SentimentOrEmotionView = ({
    label,
    score,
    type,
}: Props) => {

    const title = useMemo(() => {
        if (type === "sentiment") {
            return "SEN";
        } else if (type === "emotion") {
            return "EMO";
        }
        return "";
    }, [type]);

    const isNegative = label === SENTIMENT_LABEL.NEGATIVE

    const Icon = useMemo(() => {
        if (label === SENTIMENT_LABEL.POSITIVE) {
            return (
                <TbMoodSmile className="text-green-500" size={15} />
            );
        } else if (label === SENTIMENT_LABEL.NEUTRAL) {
            return (
                <BsEmojiNeutral className="text-orange-400" size={13} />
            );
        } else if (label === SENTIMENT_LABEL.NEGATIVE) {
            return (
                <TbMoodAngry className="text-red-600" size={15} />
            );
        }
        return <></>
    }, [label]);

    return (
        <div
            className={cn(
                "flex items-center gap-1 text-[10px]",
                isNegative && "text-red-400",
                !isNegative && "text-dark-text-primary"
            )}
            >
            <span>{title}</span>
            {Icon}
            <span>{score}</span>
        </div>
    )

};