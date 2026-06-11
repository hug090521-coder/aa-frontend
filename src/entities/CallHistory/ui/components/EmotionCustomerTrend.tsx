import { type EmotionCall } from "@/entities/Call/types";
import { EMOTION, getEmotionIcon } from "@/entities/SeatingManagement/constant/Emotions";
import { LuChevronsDown, LuChevronsUp } from "react-icons/lu";

type Props = {
  emotion?: EmotionCall;
};

export const EmotionCustomerTrend = ({ emotion }: Props) => {
  if (!emotion) return null;

  const TrendIcon = () => {
    if (emotion.emotionTrend === "up") {
      return <LuChevronsUp className="size-4" style={{ color: EMOTION[emotion.emotionLabel].color }} />;
    } else if (emotion.emotionTrend === "down") {
      return <LuChevronsDown className="size-4" style={{ color: EMOTION[emotion.emotionLabel].color }} />;
    } else {
      return null;
    }
  };

  // const color = useMemo(() => {
  //     if (!emotion) {
  //         return "";
  //     }
  //     if (emotion.emotionLabel === EmotionLabel.POSITIVE) {
  //         return "text-green-600";
  //     }
  //     if (emotion.emotionLabel === EmotionLabel.NEGATIVE) {
  //         return "text-red-600";
  //     }
  //     if (emotion.emotionLabel === EmotionLabel.NEUTRAL) {
  //         return "text-orange-400";
  //     }
  //     return "";
  // }, [emotion]);

  return (
    // <span className={cn("text-xs",
    //     color
    // )}>
    //     {/* {t(`common.emotion.emotionLabel.${emotion.emotionLabel}`)} */}
    //     {getEmotionIcon(emotion.emotionLabel)}
    //     {emotion.emotionTrend && t(`common.emotion.emotionTrend.${emotion.emotionTrend}`)}
    // </span>
    <div className="flex items-center">
      {getEmotionIcon(emotion.emotionLabel)}
      <div className="ml-1">{TrendIcon()}</div>
    </div>
  );
};
