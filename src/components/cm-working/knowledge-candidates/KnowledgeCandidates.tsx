import { useEffect, useRef, useState } from "react";
import { LuTextSelect } from "react-icons/lu";
import { FiSearch } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import { ScrollArea } from "@/components/shadcn/scroll-area";
import { Button } from "@/components/shadcn/button";
import { fetchTopicsByKeyword } from "@/entities/KnowledgeBase/Topic/service/topicService";
import type { Topic } from "@/entities/KnowledgeBase/Topic/types";
import { Input } from "@/components/shadcn/input";
import CustomTooltip from "@/components/template/CustomTooltip";
import KnowledgeSearchPanel from "./KnowledgeSearchPanel";
import KnowledgeContentSheet from "./KnowledgeContentSheet";
import type { Knowledge } from "@/entities/KnowledgeBase/Knowledge/types";
import type { SegmentOnTopic } from "@/entities/Call/types";
import { DetectedSuggestionChip } from "./DetectedSuggestionChip";
import { markDocumentFAQRead } from "@/entities/CallHistoryDetail/service/segmentService";
import { CM_WORKING_CALL_STATUS } from "@/views/AgentWorkspace/constants/cmworking.constant";
import Loading from "@/components/shared/Loading";

export interface KnowledgeCandidatesProps {
  // topicSearchs: TopicWithSegment[];
  loading: boolean;
  segmentOnTopicSearchs: SegmentOnTopic[];
  status: string;
}

const KnowledgeCandidates = ({
  loading,
  segmentOnTopicSearchs,
  status,
}: KnowledgeCandidatesProps) => {
  const searchTerm = useRef<string>("");
  const { t } = useTranslation();

  const [openSearchPanel, setOpenSearchPanel] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<Topic[]>([]);
  const [knowledgeBasesSelected, setKnowledgeBasesSelected] =
    useState<Knowledge[]>();
  const [openKBSheet, setOpenKBSheet] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleSearch = async () => {
    if (!searchTerm.current.trim()) {
      return;
    }
    try {
      setIsSearching(true);
      setOpenSearchPanel(true);
      const response = await fetchTopicsByKeyword(searchTerm.current);
      if (response) {
        setSearchResult(response);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleOpenKBSheet = (
    topic: Knowledge[],
    segmentId?: string,
    topicId?: string
  ) => {
    setKnowledgeBasesSelected(topic);
    setOpenKBSheet(true);
    if (segmentId && topicId && topic?.[0]?.topicId) {
      markDocumentFAQRead({
        segmentId,
        topicId,
        topicIdInDocument: topic[0].topicId,
      });
    }
  };

  // Enter to search
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [segmentOnTopicSearchs]);

  return (
    <div className="bg-white flex-1 w-full relative min-w-[500px] border border-gray-200 rounded-md">
      <div className="flex justify-between p-2 border-b">
        <div className="flex items-center gap-2 p-2">
          <LuTextSelect className="inline-block" />
          <span className="text-dark-text-primary font-semibold">
            {t("cmWorking.knowledgeCandidatesModal.title")}
          </span>
        </div>
        <div className="flex items-center gap-2 p-2">
          <Input
            onChange={(e) => {
              const value = e.target.value;
              searchTerm.current = value;
            }}
            onKeyDown={handleKeyDown}
            placeholder={t(
              "cmWorking.knowledgeCandidatesModal.searchPlaceholder"
            )}
          />
          <CustomTooltip title={t("cmWorking.topicSearch.searchTopic")}>
            <Button
              size="icon"
              className="aspect-square"
              onClick={handleSearch}
            >
              <FiSearch />
            </Button>
          </CustomTooltip>
        </div>
      </div>
      {loading ? (
        <div className="h-full w-full center">
          <Loading loading={true} />
        </div>
      ) : status === CM_WORKING_CALL_STATUS.FINISHED ||
        status === CM_WORKING_CALL_STATUS.GENERATING ? (
        segmentOnTopicSearchs?.length === 0 ? (
          <div className="flex justify-center">
            <p className="text-lg font-semibold text-dark-text-primary">
              {t("cmWorking.knowledgeCandidatesModal.noData")}
            </p>
          </div>
        ) : (
          <ScrollArea className="p-4 h-[calc(100vh-249px)]">
            {segmentOnTopicSearchs.map((segmentOnTopic, index) => {
              return (
                // <DetectedMessageComponent
                //   key={index}
                //   topic={topic}
                //   setOpenKBSheet={handleOpenKBSheet}
                // />
                <DetectedSuggestionChip
                  key={index}
                  segmentOnTopic={segmentOnTopic}
                  setOpenKBSheet={(val) =>
                    handleOpenKBSheet(
                      val,
                      segmentOnTopic.segmentId,
                      segmentOnTopic.topicId
                    )
                  }
                />
              );
            })}
            <div ref={messagesEndRef} />
          </ScrollArea>
        )
      ) : (
        <div className="flex justify-center">
          <p className="text-lg font-semibold text-dark-text-primary">
            {t("cmWorking.knowledgeCandidatesModal.noData")}
          </p>
        </div>
      )}
      {/* Search result */}
      {openSearchPanel && (
        <KnowledgeSearchPanel
          keyword={searchTerm.current}
          searching={isSearching}
          searchResult={searchResult}
          setOpenSearchPanel={setOpenSearchPanel}
          setOpenKBSheet={handleOpenKBSheet}
        />
      )}
      <KnowledgeContentSheet
        knowledgeBases={knowledgeBasesSelected}
        open={openKBSheet}
        onOpen={setOpenKBSheet}
      />
    </div>
  );
};

export default KnowledgeCandidates;
