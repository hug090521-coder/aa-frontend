import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/shadcn/accordion";
import { ScrollArea } from "@/components/shadcn/scroll-area";
import { LuInfo } from "react-icons/lu";
import { SummaryContent } from "./SummaryContentNew";
// import { SummaryContent } from "./SummaryContent";
import type { Segment, Call } from "@/entities/Call/types";
import { useMemo } from "react";
import { type Topic } from "@/entities/KnowledgeBase/Topic/types";
import { WarningLabelContent } from "./WarningLabelContent";
import useTranslation from "@/utils/hooks/useTranslation";
import LiveChatContent from "./LiveChatContent";
import ReportErrorSummaryContent from "./ReportErrorSummaryContent";
import { TagManagement } from "@/entities/Tag";
import AIKnowledgeContent from "./AIKnowledgeContent";
import AskGenAIContent from "./AskGenAIContent";
import AIChecklistContent from "./AIChecklistContent";

type Props = {
  callDetail?: Call;
};

function CallInfoDetailAccordion({ callDetail }: Props) {
  const { t } = useTranslation();

  // const topics = useMemo<Topic[] | []>(() => {
  //   if (!callDetail) return [];
  //   const uniqueTopics =
  //     callDetail.segments?.reduce(
  //       (acc: { seenIds: Set<string>; topics: Topic[] }, segment: Segment) => {
  //         if (segment.topics) {
  //           segment.topics.forEach((topic: Topic) => {
  //             if (!acc.seenIds.has(topic.id)) {
  //               acc.seenIds.add(topic.id);
  //               acc.topics.push(topic);
  //             }
  //           });
  //         }
  //         return acc;
  //       },
  //       { seenIds: new Set<string>(), topics: [] }
  //     ).topics || [];
  //   return uniqueTopics;
  // }, [callDetail]);

  const warningLabels = useMemo(() => {
    if (callDetail && callDetail.warningLabel) {
      return callDetail.warningLabel;
    } else {
      return [];
    }
  }, [callDetail]);


  // const agentIds = useMemo(() => {
  //   if (!callDetail || !callDetail.segments) return [];
  //   const uniqueAgentIds = new Set<string>();
  //   callDetail.segments.forEach((segment) => {
  //     if (segment.agent && segment.agent.id) {
  //       uniqueAgentIds.add(segment.agent.id);
  //     }
  //   });
  //   return Array.from(uniqueAgentIds);
  // }, [callDetail]);

  return (
    <div className="h-full w-full">
      <div className="h-[52px] flex items-center gap-2 p-2 2xl:p-4 border-b">
        <LuInfo className="w-4 h-4 text-dark-text-primary" />
        <span className="text-dark-text-primary font-semibold text-sm">
          {t("callHistoryDetail.callDetail")}
        </span>
      </div>
      <ScrollArea className="h-[calc(100%-52px)] w-full px-2 2xl:px-4 py-3">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger>
              {t("callHistoryDetail.callSummary.title")}
            </AccordionTrigger>
            <AccordionContent>
              {/* <SummaryContent
                summaries={callDetail?.summaries || []}
                summaryTemplates={callDetail?.summaryTemplates || []}
                callId={callDetail?.id || ""}
              /> */}
              <SummaryContent
                summaries={callDetail?.summaries || []}
                summaryTemplates={callDetail?.summaryTemplates || []}
                summaryHistory={callDetail?.summaryHistory || []}
                callId={callDetail?.id || ""}
                summaryReportList={callDetail?.summaryReports || []}
              />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>
              {t("callHistoryDetail.tags.title")}
            </AccordionTrigger>
            <AccordionContent>
              {callDetail?.id && <TagManagement callId={callDetail.id} />}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-3">
            <AccordionTrigger>
              {t("callHistoryDetail.reportErrorSummary.title")}
            </AccordionTrigger>
            <AccordionContent>
              <ReportErrorSummaryContent
                callId={callDetail?.id || ""}
                templateList={callDetail?.summaryTemplates || []}
                errorReportList={callDetail?.summaryReports || []}
                summaries={callDetail?.summaries || []}
              />
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-4">
            <AccordionTrigger>
              {t("callHistoryDetail.historyChat.title")}
            </AccordionTrigger>
            <AccordionContent>
              <LiveChatContent
                agentIds={callDetail?.agentId ? [callDetail.agentId] : []}
                start={new Date(callDetail?.start ?? Date.now())}
                end={new Date(callDetail?.end ?? Date.now())}
              />
            </AccordionContent>
          </AccordionItem>
          {/* Tags on Call */}
          <AccordionItem value="item-5">
            <AccordionTrigger>
              {t("callHistoryDetail.warningLabel.title")}
            </AccordionTrigger>
            <AccordionContent>
              <WarningLabelContent warningLabels={warningLabels} />
            </AccordionContent>
          </AccordionItem>
          {/* AI Knowledges Assist */}
          <AccordionItem value="item-6">
            <AccordionTrigger>
              {t("callHistoryDetail.aiKnowledge.title")}
            </AccordionTrigger>
            <AccordionContent>
              {callDetail && (
                <AIKnowledgeContent callId={callDetail.id} />
              )}
            </AccordionContent>
          </AccordionItem>
          {/* Hỏi Gen AI */}
          <AccordionItem value="item-7">
            <AccordionTrigger>
              {t("callHistoryDetail.askGenAI.title")}
            </AccordionTrigger>
            <AccordionContent>
              {callDetail?.id && (
                <AskGenAIContent askGenAIContent={callDetail.askGenAIsDetail || []} />
              )}
            </AccordionContent>
          </AccordionItem>
          {/* AI Checklist */}
          <AccordionItem value="item-8">
            <AccordionTrigger>
              {t("callHistoryDetail.aiChecklist.title")}
            </AccordionTrigger>
            <AccordionContent>
              {callDetail && (
                <AIChecklistContent
                  aiCheckListData={callDetail.aiChecklistOnCallDetail || []}
                />
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </ScrollArea>
    </div>
  );
}

export default CallInfoDetailAccordion;
