import { useContext } from "react"
import { CallHistoryDetailContext } from "./CallHistoryDetailProvider"
import { EmotionLabel } from "@/entities/Call/types";

export const mergeSentimentAndEmotionLabel = (
  sentimentlabel?: string,
  emotionlabel?: string
) => {

  if (!sentimentlabel || !emotionlabel) {
    return '';
  }

  let label = '';
  switch (sentimentlabel) {
    case EmotionLabel.NEGATIVE: {
      if ([EmotionLabel.NEGATIVE, EmotionLabel.NEUTRAL].includes(emotionlabel)) {
        label = EmotionLabel.NEGATIVE;
      }
      break;
    }
    case EmotionLabel.NEUTRAL: {
      if (emotionlabel === EmotionLabel.NEGATIVE) {
        label = EmotionLabel.NEGATIVE;
      } else if (emotionlabel === EmotionLabel.NEUTRAL) {
        label = EmotionLabel.NEUTRAL;
      }
      break;
    }
    case EmotionLabel.POSITIVE: {
      if (emotionlabel === EmotionLabel.NEGATIVE) {
        label = EmotionLabel.NEGATIVE;
      } else if (emotionlabel === EmotionLabel.NEUTRAL) {
        label = EmotionLabel.POSITIVE;
      }
      break;
    }
    default:
      break;
  }
  return label;
} 


export const useCallHistoryDetail = () => {
    const context = useContext(CallHistoryDetailContext);

    if (!context) {
        throw new Error(
            'useCallHistoryDetail must be used inside CallHistoryDetailProvider',
        );
    }

    return context;
}