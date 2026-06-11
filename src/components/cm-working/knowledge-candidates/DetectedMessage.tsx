import React from "react";
import { LuLocate } from "react-icons/lu";

import { Button } from "@/components/shadcn/button";

import { useTranslation } from "react-i18next";
import type { Knowledge } from "@/entities/KnowledgeBase/Knowledge/types";
import { type TopicWithSegment } from "@/entities/KnowledgeBase/Topic/types";
import { formatDatetimeAndHour } from "@/lib/utils";

interface DetectedMessageComponentProps {
  topic: TopicWithSegment;
  setOpenKBSheet: (value: Knowledge[]) => void;
}

const DetectedMessageComponent: React.FC<DetectedMessageComponentProps> = ({
  topic,
  setOpenKBSheet,
}) => {
  const { t } = useTranslation();

  const onClickShowSegment = () => {
    const keywordHighlightEle = document.getElementById(topic.segmentId);
    if (keywordHighlightEle) {
      keywordHighlightEle.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "center",
      });
      keywordHighlightEle.style.color = "darksalmon";
      setTimeout(() => {
        if (keywordHighlightEle.role === "agent") {
          keywordHighlightEle.style.color = "white";
        } else {
          keywordHighlightEle.style.color = "#09090B";
        }
      }, 1500);
    }
  };

  return (
    <div className="p-4 bg-gray-50 rounded-lg shadow-md mb-4">
      {/* Header Section */}
      <div className="flex items-center text-sm text-gray-500">
        <span>
          {formatDatetimeAndHour(new Date(topic?.segmentCreatedAt))}
        </span>
        <Button
          variant="link"
          onClick={onClickShowSegment}
          className="ml-2 text-blue-500 hover:underline flex items-center gap-1"
        >
          <LuLocate className="ml-2" />
          {t("cmWorking.knowledgeCandidatesModal.transcriptLook")}
        </Button>
      </div>

      <div className="mt-3 w-full">
        <div className="flex flex-wrap w-full gap-1 mt-2">
          <Button
            variant="outline"
            onClick={() => setOpenKBSheet(topic?.knowledgeBases || [])}
            className="max-w-[500px]"
          >
            <span className="truncate">
              {topic.title}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DetectedMessageComponent;
