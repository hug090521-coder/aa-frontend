import { Card } from "@/components/ui";
import Progress from "@/components/ui/Progress";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";
import { type AIGuidanceTagOnSegmentType, SENTIMENT_COLOR } from "./types";
import { useTranscription } from "./lib/useTranscription";
import { AIGuidanceTag } from "./components/AIGuidanceTag";
import { mergeSegmentAndEmotionLabel } from "@/utils/util";

export interface CustomerMessageProps {
  message: string;
  sentimentlabel?: string;
  emotionlabel?: string;
  sentimentvalue?: number;
  phonenumber?: string;
  status?: boolean;
  segmentId?: string;
  segmentCreatedAt?: number;
  aiGuidanceTagOnSegments?: AIGuidanceTagOnSegmentType[]
}

function CustomerMessage({
  sentimentlabel,
  emotionlabel,
  message,
  sentimentvalue = 0,
  phonenumber,
  status,
  segmentId,
  segmentCreatedAt,
  aiGuidanceTagOnSegments,
}: CustomerMessageProps) {

  const { t } = useTranslation();

  const {
    getIconSegment,
    onCopy,
  } = useTranscription();

  const label = useMemo(() => {
    return mergeSegmentAndEmotionLabel(sentimentlabel, emotionlabel);
  }, [sentimentlabel, emotionlabel]);

  return (
    <div className="flex flex-col justify-items-start">
      <div className="flex gap-1">
        {sentimentlabel && (
          <div className={`content-start pt-1`}>
            <Progress
              customColorClass={SENTIMENT_COLOR[label] || 'text-gray-400'}
              variant="circle"
              width={32}
              percent={100}
              customInfo={getIconSegment(label)}
            />
          </div>
        )}
        <Card
          className=" mr-4 rounded-sm w-full"
          bodyClass="p-2"
          onClick={() => onCopy(message)}
        >
          <p
            role="customer"
            id={segmentId}
            className="text-dark-text-primary"
            dangerouslySetInnerHTML={{ __html: message }}
          />
        </Card>
      </div>
      {aiGuidanceTagOnSegments &&
        aiGuidanceTagOnSegments.map((aiGuidanceTag, index) =>
          <AIGuidanceTag
            key={index}
            channel="customer"
            type={aiGuidanceTag.type}
            name={aiGuidanceTag.name}
            description={aiGuidanceTag.description}
          />
        )
      }
    </div>
  );
}

export default CustomerMessage;
