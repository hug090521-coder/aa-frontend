import { AIKnowledge } from "@/entities/SilentMonitoring/ui/components/AIKnowledge";
import { useTranslation } from "react-i18next";
import { useSegmentOnTopicsByCallId } from "../../service/callHistoryDetailService";

type Props = {
  callId: string | undefined;
};

function AIKnowledgeContent({ callId }: Props) {
  const { t } = useTranslation();

  // const aiKnowledges = segments.flatMap(
  //   (segment) => segment.segmentsOnTopics || []
  // );

  const {
    data: aiKnowledges = [],
  } = useSegmentOnTopicsByCallId(callId || "");

  if (!callId) {
    return <></>;
  }


  return aiKnowledges.length > 0 ? (
    <div className="max-h-80 overflow-y-auto">
      <AIKnowledge aiKnowledges={aiKnowledges} />
    </div>
  ) : (
    <div className="">
      <p className="">{t("common.noData")}</p>
    </div>
  );
}

export default AIKnowledgeContent;
