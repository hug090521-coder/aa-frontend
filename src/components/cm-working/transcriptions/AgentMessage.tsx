import { Card, Progress } from "@/components/ui";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useTranscription } from "./lib/useTranscription";
import { type AIGuidanceTagOnSegmentType, SENTIMENT_COLOR } from "./types";
import { AIGuidanceTag } from "./components/AIGuidanceTag";
import { mergeSegmentAndEmotionLabel } from "@/utils/util";

export interface AgentMessageProps {
  message: string;
  segmentId?: string;
  segmentCreatedAt?: number;
  emotionlabel?: string;
  sentimentlabel?: string;
  sentimentvalue?: number;
  aiGuidanceTagOnSegments?: AIGuidanceTagOnSegmentType[]
}

function AgentMessage({
  message,
  segmentId,
  segmentCreatedAt,
  sentimentlabel,
  emotionlabel,
  sentimentvalue = 0,
  aiGuidanceTagOnSegments,
}: AgentMessageProps) {
  const { t } = useTranslation();

  const {
    getIconSegment,
    onCopy,
  } = useTranscription();

  const label = useMemo(() => {
    return mergeSegmentAndEmotionLabel(sentimentlabel, emotionlabel);
  }, [sentimentlabel, emotionlabel]);

  return (
    <div className="flex flex-col justify-items-end ">
      <div className="flex gap-1 w-full">
        <Card
          className="bg-primary rounded-sm w-full ml-4"
          bodyClass="p-2"
          onClick={() => onCopy(message)}
        >
          <p
            role="agent"
            id={segmentId}
            className="text-white text-sm text-right"
            dangerouslySetInnerHTML={{ __html: message }}
          />
        </Card>
        {sentimentlabel && (
          <div className={`content-start pt-1`}>
            <Progress
              customColorClass={SENTIMENT_COLOR[label] || 'text-gray-400'}
              variant="circle"
              width={32}
              // percent={sentimentvalue * 100}
              percent={100}
              customInfo={getIconSegment(label)}
            />
          </div>
        )}
      </div>
      {aiGuidanceTagOnSegments &&
        aiGuidanceTagOnSegments.map(aiGuidanceTag =>
          <AIGuidanceTag
            channel="agent"
            type={aiGuidanceTag.type}
            name={aiGuidanceTag.name}
            description={aiGuidanceTag.description}
          />
        )
      }
    </div>
  );
}

export default AgentMessage;
