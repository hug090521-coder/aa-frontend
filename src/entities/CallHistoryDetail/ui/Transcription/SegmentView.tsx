import React, { useMemo } from "react";
import { User as AvatarUser } from "lucide-react";
import dayjs from "dayjs";

import type { Segment } from "@/entities/Call/types/index";
import {
  ContextMenu,
  ContextMenuTrigger,
} from "@/components/shadcn/context-menu";
import {
  AvatarFallback,
  AvatarImage,
  Avatar as AvatarShadcn,
} from "@/components/shadcn/avatar";
import { cn } from "@/lib/utils";
import classNames from "@/utils/classNames";
import type { TNoteListFilted } from "../../types/memo.type";
import { AVATAR_FALLBACK_CLASSES, getAvatarFallback } from "@/utils/avatar";
import type { User } from "@/@types/users";
import Highlighter from "react-highlight-words";
import { AIGuidanceTagOnSegment } from "./AIGuidanceTagOnSegment";
import { SentimentOrEmotionView } from "./SentimentOrEmotionView";
import { mergeSegmentAndEmotionLabel } from "@/utils/util";
import { SENTIMENT_LABEL } from "@/components/cm-working/transcriptions/types";
import { type AiGuidanceType } from "@/constants/ai-guidance";

function Avatar({
  channel,
  agent,
  isNegative = false,
  isPositive = false,
}: {
  channel: "agent" | "customer";
  agent?: User;
  isNegative?: boolean;
  isPositive?: boolean;
}) {

  const isCustomer = channel === "customer";
  const isAgent = channel === "agent";
  const fullName =
    `${agent?.firstName || ""} ${agent?.lastName || ""}`.trim() || "Anonymous";

  return (
    <div
      className={cn(`rounded-full flex items-center justify-center bg-gray-100`,
        isNegative && "border-2 border-red-400",
        isPositive && "border-2 border-green-500",
        isCustomer && "w-8 h-8",
        (isAgent && !isNegative && !isPositive) && "w-8 h-8"
      )}
    >
      {channel === "agent" ? (
        <AvatarShadcn className="w-8 h-8">
          <AvatarImage src={agent?.avatarUrl || ""} alt="avatar" />
          <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
            {getAvatarFallback(fullName)}
          </AvatarFallback>
        </AvatarShadcn>
      ) : (
        <AvatarUser className={cn("w-4 h-4",
          isNegative && "text-red-400",
          isPositive && "text-green-500",
        )} />
      )}
    </div>
  );
}

interface SegmentViewProps {
  segment?: Segment | undefined;
  index: number;
  isHighlighted: boolean;
  transcriptRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  agent?: User;
  memoData?: TNoteListFilted;
  searchWords: string[];
  playFrom: (from?: number, end?: number) => void;
  // openReportSentence: (sentence: Segment) => void;
  // openUpdateDialog: (sentence: Segment) => void;
}

function SegmentView({
  segment,
  index,
  transcriptRefs,
  isHighlighted,
  agent,
  memoData,
  searchWords,
  playFrom,
  // openReportSentence,
  // openUpdateDialog,
}: SegmentViewProps) {
  const isChannelAgent = useMemo(() => {
    return segment?.channel === "agent";
  }, [segment?.channel]);

  const { isNegative, isPositive } = useMemo(() => {
    const label = mergeSegmentAndEmotionLabel(
      segment?.sentimentLabel,
      segment?.emotionLabel
    );
    return {
      isNegative: label === SENTIMENT_LABEL.NEGATIVE,
      isPositive: label === SENTIMENT_LABEL.POSITIVE,
    };
  }, [segment?.sentimentLabel, segment?.emotionLabel]);

  return (
    <ContextMenu>
      <ContextMenuTrigger>
        <div
          ref={(el) => {
            transcriptRefs.current[index] = el;
          }}
          className={`mt-4 flex items-start cursor-pointer ${isChannelAgent ? "justify-end" : "justify-start"
            }`}
          onClick={() => playFrom(segment?.start, segment?.end)}
        >
          {!isChannelAgent && (
            <div className="mt-[18px]">
              <Avatar
                channel="customer"
                isNegative={isNegative}
                isPositive={isPositive}
              />
            </div>
          )}

          <div
            className={cn(
              "flex flex-col gap-0.5 mx-1.5 text-xs",
              isChannelAgent ? "items-end" : "items-start"
            )}
          >
            <div className="flex items-center">
              <SentimentOrEmotionView
                label={segment?.emotionLabel}
                score={segment?.emotionScore}
                type="emotion"
              />
              <div className="h-2.5 w-[1px] bg-gray-300 mx-1" />
              <SentimentOrEmotionView
                label={segment?.sentimentLabel}
                score={segment?.sentimentScore}
                type="sentiment"
              />
            </div>
            <div
              className={`min-w-[120px] max-w-[75%] flex flex-col p-3 rounded-md text-black  ${isChannelAgent
                ? "bg-blue-50 border border-blue-200 text-neutral-800"
                : "border"
                } `}
              style={
                isHighlighted
                  ? {
                    backgroundColor: "#3867d6",
                    color: "#fff",
                  }
                  : undefined
              }
            >
              {/* {segment?.transcriptNorm} */}
              <Highlighter
                autoEscape
                highlightClassName="highlight"
                searchWords={searchWords}
                textToHighlight={segment?.transcriptNorm || ""}
              />
              <p
                className={classNames(
                  "mt-2.5 -mb-2 text-[10px] ",
                  isChannelAgent ? "text-right" : "text-left",
                  isHighlighted ? "text-gray-300" : "text-gray-500"
                )}
              >
                {dayjs(segment?.createdAt || "").format("HH:mm")}
              </p>
            </div>
            {segment &&
              segment?.aiGuidanceTagOnSegment &&
              segment.aiGuidanceTagOnSegment.map((aiGuidanceTag) => (
                <AIGuidanceTagOnSegment
                  isAgent={isChannelAgent}
                  type={aiGuidanceTag.type as AiGuidanceType}
                  name={aiGuidanceTag.name}
                  createdAt={aiGuidanceTag.createdAt}
                  description={aiGuidanceTag.description}
                />
              ))}
          </div>
          {isChannelAgent && (
            <div className="mt-[18px]">
              <Avatar
                channel="agent"
                agent={segment?.agent}
                isNegative={isNegative}
                isPositive={isPositive}
              />
            </div>
          )}
        </div>
      </ContextMenuTrigger>
      {/* <ContextMenuContent>
        <ContextMenuItem
          onSelect={(e: any) => {
            openReportSentence(data);
          }}
        >
          Báo cáo lỗi
        </ContextMenuItem>

        <ContextMenuItem
          onSelect={(e: any) => {
            openUpdateDialog(data);
          }}
        >
          Chỉnh sửa
        </ContextMenuItem>
      </ContextMenuContent> */}
    </ContextMenu>
  );
}



export default SegmentView;
