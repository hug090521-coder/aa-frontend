import { useTranslation } from "react-i18next";

import { type AIChecklistOnCall } from "@/components/cm-working/ai-checklist/types";
import { AIChecklistItem } from "@/components/cm-working/ai-checklist/ui/components/AIChecklistItem";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/shadcn/tabs";

type Props = {
  aiCheckListData: AIChecklistOnCall[];
};

function AIChecklistContent({ aiCheckListData }: Props) {
  const { t } = useTranslation();

  const tabConfigs = [
    {
      value: "all",
      label: t("callHistoryDetail.aiChecklist.total", {
        quantity: aiCheckListData.length,
      }),
      data: aiCheckListData,
    },
    {
      value: "mentioned",
      label: t("callHistoryDetail.aiChecklist.mentioned", {
        quantity: aiCheckListData.filter((item) => item.completed).length,
      }),
      data: aiCheckListData.filter((item) => item.completed),
    },
    {
      value: "notMentioned",
      label: t("callHistoryDetail.aiChecklist.notMentioned", {
        quantity: aiCheckListData.filter((item) => !item.completed).length,
      }),
      data: aiCheckListData.filter((item) => !item.completed),
    },
  ];

  return (
    <div>
      {aiCheckListData.length > 0 ? (
        <Tabs defaultValue="all">
          <TabsList>
            {tabConfigs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="mt-1 max-h-52 overflow-y-auto">
            {tabConfigs.map((tab) => (
              <TabsContent key={tab.value} value={tab.value}>
                <div className="space-y-3">
                  {tab.data.length > 0 ? (
                    tab.data.map((aiChecklist) => (
                      <AIChecklistItem
                        key={aiChecklist.name}
                        completed={aiChecklist.completed}
                        name={aiChecklist.name}
                      />
                    ))
                  ) : (
                    <div className="h-full">
                      <p>{t("common.noData")}</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            ))}
          </div>
        </Tabs>
      ) : (
        <div className="">
          <p>{t("common.noData")}</p>
        </div>
      )}
    </div>
  );
}

export default AIChecklistContent;
