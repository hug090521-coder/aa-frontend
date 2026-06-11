import { useTranslation } from "react-i18next";

import { Button } from "@/components/shadcn/button";
import { IoCloseOutline } from "react-icons/io5";
import { LuLoader } from "react-icons/lu";

import type { Topic } from "@/entities/KnowledgeBase/Topic/types";
import type { Knowledge } from "@/entities/KnowledgeBase/Knowledge/types";

type Props = {
  keyword: string;
  searching: boolean;
  searchResult: any[];
  setOpenSearchPanel: (value: boolean) => void;
  setOpenKBSheet: (value: Knowledge[]) => void;
};

function KnowledgeSearchPanel({
  keyword,
  searching,
  searchResult,
  setOpenSearchPanel,
  setOpenKBSheet,
}: Props) {
  const { t } = useTranslation();
  console.log('searchResult = ', searchResult);

  return (
    <div className="absolute right-0 bottom-0 top-[69px] left-1/2 bg-white border-l shadow-lg flex flex-col">
      <div className="flex justify-between items-center gap-2 p-2">
        <span className="font-medium">
          {t("cmWorking.topicSearch.searchResults")}: <b>{keyword}</b>
        </span>
        <Button
          size="icon"
          variant="outline"
          className="px-2"
          onClick={() => setOpenSearchPanel(false)}
        >
          <IoCloseOutline className="w-6 h-6" />
        </Button>
      </div>
      <div className="flex-1 p-2 w-full overflow-y-auto">
        {searching ? (
          <div className="flex items-center justify-center gap-2 w-full">
            <LuLoader className="animate-spin w-6 h-6" />
            <p className="text-lg font-medium text-dark-text-primary">
              {t("cmWorking.topicSearch.searching")}...
            </p>
          </div>
        ) : (searchResult?.length > 0 && !!searchResult[0]) ? (
          <div className="flex flex-col gap-2">
            {searchResult.map((topic, index) => (
              <div className="border rounded-lg overflow-hidden">
                <div
                  key={index}
                  className="p-2 space-y-2 w-full hover:cursor-pointer hover:bg-gray-50 transition-all"
                  onClick={() =>
                    // topic.knowledgeBases && setOpenKBSheet(topic.knowledgeBases)
                    setOpenKBSheet([{
                      id: topic.kbId,
                      content: topic.answer || topic.pageContent || topic.content || '',
                      name: '',
                      topicId: topic.topicId,
                    }])
                  }
                >
                  <p className="text-base font-semibold text-dark-text-primary">
                    {topic?.title}
                  </p>
                  {/* {topic?.keywords && topic?.keywords.length > 0 && (
                  <div className="flex gap-[6px] flex-wrap pl-2">
                    {topic.keywords &&
                      topic.keywords.map((keyword) => (
                        <Button
                          key={keyword.id}
                          className="bg-slate-200 text-dark-text-primary text-left max-w-full break-words whitespace-normal"
                          onClick={() =>
                            topic.knowledgeBases &&
                            setOpenKBSheet(topic.knowledgeBases)
                          }
                        >
                          <span className="">
                            {String(keyword.text).charAt(0).toUpperCase() +
                              String(keyword.text).slice(1)}
                          </span>
                        </Button>
                      ))}
                  </div>
                )} */}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex justify-center">
            <p className="text-base font-semibold text-dark-text-primary">
              {t("common.noData")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default KnowledgeSearchPanel;
