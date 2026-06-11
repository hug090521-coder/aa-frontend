import React from "react";
import { LuLocate } from "react-icons/lu";

import { Button } from "@/components/shadcn/button";

import { useTranslation } from "react-i18next";
import type { Knowledge } from "@/entities/KnowledgeBase/Knowledge/types";
import { formatDatetimeAndHour } from "@/lib/utils";
import { type SegmentOnTopic } from "@/entities/Call/types";

interface Props {
  segmentOnTopic: SegmentOnTopic;
  setOpenKBSheet: (value: Knowledge[]) => void;
}

export const DetectedSuggestionChip: React.FC<Props> = ({
  segmentOnTopic,
  setOpenKBSheet,
}) => {
  const { t } = useTranslation();

  const onClickShowSegment = () => {
    const keywordHighlightEle = document.getElementById(segmentOnTopic.segmentId);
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
        <span className="text-nowrap">
          {formatDatetimeAndHour(new Date(segmentOnTopic?.createdAt || ''), 'HH:mm')}
        </span>
        <Button
          variant="link"
          onClick={onClickShowSegment}
          className="ml-1 text-blue-500 hover:underline flex items-center gap-1 text-wrap text-[13px]"
        >
          <LuLocate className="" />
          {t("cmWorking.knowledgeCandidatesModal.transcriptLook")}
        </Button>
      </div>

      <div className="mt-3 w-full">
        <div className="flex flex-wrap w-full gap-1 mt-2">
          {segmentOnTopic.documentFAQ?.map((document, index) => {
            const knowledge: Knowledge[] = [{
              id: document.kbId,
              content: document.answer || document.pageContent || document.content || '',
              name: '',
              topicId: document.topicId,
            }];
            return (
              <Button
                variant="outline"
                onClick={() => setOpenKBSheet(knowledge)}
                className="max-w-[500px]"
              >
                <span className="truncate">
                  {document.title}
                </span>
              </Button>
            )
          })}
        </div>
      </div>
    </div>
  );
};
