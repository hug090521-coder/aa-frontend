import KnowledgeContentSheet from "@/components/cm-working/knowledge-candidates/KnowledgeContentSheet";
import { type Knowledge } from "@/entities/KnowledgeBase/Knowledge/types";
import { type Topic } from "@/entities/KnowledgeBase/Topic/types";
import useTranslation from "@/utils/hooks/useTranslation";
import { useState } from "react";

export const TopicContent = ({
    topics
}: { topics: Topic[] }) => {
    const { t } = useTranslation();

    const [KnowledgeBasesSelected, setKnowledgeBasesSelected] = useState<Knowledge[]>();
    const [openKBSheet, setOpenKBSheet] = useState(false);

    const handleClickTopic = (KBs: Knowledge[]) => {
        setKnowledgeBasesSelected(KBs);
        setOpenKBSheet(true);
    }

    if (!topics || topics.length === 0) {
        return <>{t("callHistoryDetail.warningLabel.empty")}</>;
    }

    return (
        <>
            <ul className="list-disc pl-4 ">
                {topics.map(topic => (
                    <li className="mb-1.5">
                        <a className="text-primary hover:border-b border-primary cursor-pointer"
                            onClick={() => handleClickTopic(topic.knowledgeBases || [])}
                        >
                            {topic.title}
                        </a>
                    </li>
                ))}
            </ul>
            <KnowledgeContentSheet
                knowledgeBases={KnowledgeBasesSelected}
                open={openKBSheet}
                onOpen={setOpenKBSheet}
            />
        </>
    );
}