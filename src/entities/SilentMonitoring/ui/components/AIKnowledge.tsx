import { type SegmentOnTopic } from "@/entities/Call/types"
import { LuTextSelect } from "react-icons/lu"
import { AIKnowledgeItem } from "./AIKnowledge/AIKnowledgeItem"
import KnowledgeContentSheet from "@/components/cm-working/knowledge-candidates/KnowledgeContentSheet"
import { useCallback, useMemo, useState } from "react"
import { type Knowledge } from "@/entities/KnowledgeBase/Knowledge/types"
import useTranslation from "@/utils/hooks/useTranslation"

type Props = {
    aiKnowledges: SegmentOnTopic[]
}

export const AIKnowledge = ({
    aiKnowledges,
}: Props) => {
    const { t } = useTranslation();
    const [openKBSheet, setOpenKBSheet] = useState(false);
    const [knowledgesSelected, setKnowledgesSelected] = useState<Knowledge[]>();

    const handleOpenKBSheet = (knowledges: Knowledge[]) => {
        setKnowledgesSelected(knowledges);
        setOpenKBSheet(true);
    };

    // hàm Lọc trùng topicId trong tất cả documentFAQ
    // const dedupSegmentOnTopicSearchs = useCallback((segmentOnTopics: SegmentOnTopic[]) => {
    //     const seenTopicIds = new Set<string>();
    //     return segmentOnTopics
    //         .map(item => {
    //             const filteredFAQ = (item.documentFAQ ?? [])
    //                 .filter(doc => {
    //                     if (seenTopicIds.has(doc.topicId)) {
    //                         return false;
    //                     };
    //                     seenTopicIds.add(doc.topicId);
    //                     return true;
    //                 });
    //             return { ...item, documentFAQ: filteredFAQ };
    //         })
    //         .filter(item => (item.documentFAQ?.length ?? 0) > 0);
    // }, []);

    // const aiKnowledgeFilters = useMemo(() => {
    //     return dedupSegmentOnTopicSearchs(aiKnowledges);
    // }, [aiKnowledges, dedupSegmentOnTopicSearchs]);

    return (
        <>
            <div className="flex flex-col flex-grow border border-gray-200 rounded-md bg-white min-w-60">
                {/* title */}
                <div className="flex items-center justify-between px-3 py-4 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        <LuTextSelect color="black" size={16} />
                        <span className="text-black font-semibold">
                            {t("silentMonitoring.aiKnowledge.title")}
                        </span>
                    </div>
                </div>
                {/* content */}
                <div className="flex flex-col p-3 gap-5 overflow-y-auto max-h-[calc(100vh-472px)]">
                    {/* {aiKnowledgeFilters
                        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                        .map(aiKnowledge => {
                            return <AIKnowledgeItem
                                key={aiKnowledge.segmentId}
                                aiKnowledge={aiKnowledge}
                                setOpenKBSheet={handleOpenKBSheet}
                                aiKnowledges={aiKnowledges}

                            />
                        })} */}
                        <AIKnowledgeItem
                            aiKnowledges={aiKnowledges}
                            setOpenKBSheet={handleOpenKBSheet}
                        />
                </div>
            </div>
            <KnowledgeContentSheet
                knowledgeBases={knowledgesSelected}
                open={openKBSheet}
                onOpen={setOpenKBSheet}
            />
        </>
    )
}