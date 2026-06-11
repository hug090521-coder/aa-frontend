import { type Sentiment } from "@/entities/Call/types";
import { TbMoodAngryFilled, TbMoodSmileFilled } from "react-icons/tb";

interface SentimentViewProps {
    sentiments: Sentiment[];
}

export const SentimentView = ({
    sentiments,
}: SentimentViewProps) => {

    return (
        <div className="flex items-center justify-start gap-2 text-xs text-black">
            {sentiments?.map((sentiment, index) => {
                if (sentiment.label === "positive") {
                    return (
                        <div className="flex items-center gap-1" key={index}>
                            <TbMoodSmileFilled className="text-green-500" size={18} />
                            {sentiment.total}
                        </div>
                    );
                } 
                // else if (sentiment.label === "neutral") {
                //     return (
                //         <div className="flex items-center gap-1" key={index}>
                //             <BsFillEmojiNeutralFill className="text-orange-300" size={15} />
                //             {sentiment.total}
                //         </div>
                //     );
                // }
                 else if (sentiment.label === "negative") {
                    return (
                        <div className="flex items-center gap-1" key={index}>
                            <TbMoodAngryFilled className="text-red-600" size={18} />
                            {sentiment.total}
                        </div>
                    );
                }
                return null;
            })}
        </div>
    )
}