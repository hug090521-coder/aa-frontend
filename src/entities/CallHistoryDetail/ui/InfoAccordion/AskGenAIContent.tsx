import type { AskGenAI } from "@/entities/Call/types";
import { formatMilliSeconds } from "@/utils/formatTime";
import { useTranslation } from "react-i18next";
import { AiOutlineQuestionCircle } from "react-icons/ai";
import { GoCopilot } from "react-icons/go";
import { LuClock4 } from "react-icons/lu";

type Props = {
  askGenAIContent: AskGenAI[];
};

function AskGenAIContent({ askGenAIContent }: Props) {
  const { t } = useTranslation();

  return (
    <div className="max-h-80 overflow-y-auto space-y-3">
      {askGenAIContent.length > 0 ? (
        askGenAIContent.map((item) => (
          <div key={item.id} className="border-b pb-3 space-y-1">
            <div className="flex items-center gap-[6px]">
              <LuClock4 className="size-4 text-blue-primary" />
              <p className="text-[11px] text-dark-text-secondary">
                {formatMilliSeconds(item.createdAt)}
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-[6px]">
                <AiOutlineQuestionCircle className="size-4 text-blue-primary" />
                <p className="text-[13px] font-semibold text-dark-text-primary">
                  {item.question}
                </p>
              </div>
              <div className="flex items-center gap-[6px]">
                <GoCopilot className="size-4 text-blue-primary" />
                <div 
                  className="text-[13px] text-dark-text-primary"
                  dangerouslySetInnerHTML={{
                    __html: item.answer
                  }}
                />
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="text-gray-500">
          <p>{t("common.noData")}</p>
        </div>
      )}
    </div>
  );
}

export default AskGenAIContent;
