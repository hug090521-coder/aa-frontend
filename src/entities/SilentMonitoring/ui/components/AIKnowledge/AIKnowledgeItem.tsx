import { type SegmentOnTopic } from "@/entities/Call/types";
import { type Knowledge } from "@/entities/KnowledgeBase/Knowledge/types";
import { formatTimeHHmm } from "@/lib/utils";
import { FaCaretRight } from "react-icons/fa";
import { KnowledgeButton } from "./KnowledgeButton";
import useTranslation from "@/utils/hooks/useTranslation";
import { useCallback, useMemo } from "react";

type Props = {
  setOpenKBSheet: (value: Knowledge[]) => void;
  aiKnowledges: SegmentOnTopic[];
};

export const AIKnowledgeItem = ({ setOpenKBSheet, aiKnowledges }: Props) => {
  const { t } = useTranslation();

  // Hàm tính duplicateDocQuantity cho 1 topicId
  const getDuplicateDocQuantity = useCallback(
    (topicId: string) =>
      aiKnowledges.filter((doc) => doc?.topicId === topicId).length,
    [aiKnowledges]
  );

  // Lọc dữ liệu để render
  const aiKnowledge = useMemo(() => {
    const seenTopicIds = new Set<string>();

    return aiKnowledges
      .map((item) => {
        const filteredFAQ =
          item.documentFAQ?.filter((doc) => {
            // bỏ qua nếu đã có topicId
            if (seenTopicIds.has(doc.topicId)) return false;

            // bỏ qua nếu không có duplicate
            // if (getDuplicateDocQuantity(doc.topicId) === 0) return false;

            seenTopicIds.add(doc.topicId);
            return true;
          }) ?? [];

        return { ...item, documentFAQ: filteredFAQ };
      })
      // chỉ giữ aiKnowledge có ít nhất 1 FAQ hợp lệ
      .filter((item) => item.documentFAQ.length > 0);
  }, [aiKnowledges]);

  return (
    <>
      {aiKnowledge
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .map((item, idx) => (
          <div
            key={idx}
            className="flex flex-col items-start text-black text-xs gap-2"
          >
            <p className="flex items-center justify-center gap-1 text-gray-400">
              <FaCaretRight className="text-gray-500" />
              <span>{formatTimeHHmm(item.createdAt)}</span>
              <span className="ml-1">
                {t("silentMonitoring.aiKnowledge.systemDetectLabel")}
              </span>
            </p>

            <div className="flex flex-wrap gap-2">
              {item.documentFAQ.map((doc, index) => {
                const knowledge: Knowledge[] = [
                  {
                    id: doc.kbId,
                    content: doc.answer || doc.pageContent || doc.content || "",
                    name: "",
                    topicId: doc.topicId,
                  },
                ];

                return (
                  <KnowledgeButton
                    key={index}
                    duplicateDocQuantity={getDuplicateDocQuantity(doc.topicId)}
                    label={doc.title}
                    onClick={() => setOpenKBSheet(knowledge)}
                    read={doc.read}
                  />
                );
              })}
            </div>
          </div>
        ))}
    </>
  );
};
