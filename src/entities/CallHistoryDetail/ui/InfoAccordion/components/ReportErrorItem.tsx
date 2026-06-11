import type { SummaryTemplateWithStatus } from "../ReportErrorSummaryContent";
import type { SummaryTemplate } from "@/entities/SummaryTemplate/types";
import type { Summary } from "@/entities/Call/types";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/shadcn/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/shadcn/collapsible";
import { useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/shadcn/tabs";
import { cn } from "@/lib/utils";
import { generateNodeListText } from "@/entities/CallHistoryDetail/lib/utils";

type Props = {
  template: SummaryTemplateWithStatus;
  reportErrorList?: TSummaryReport;
  handleViewReportError: (
    template: SummaryTemplate,
    summary: Summary | null
  ) => void;
};

function ReportErrorItem({
  template,
  reportErrorList,
  handleViewReportError,
}: Props) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <li key={template.id} className="border rounded-md px-2 py-3">
      {template.status === "false" ? (
        <Collapsible
          open={isOpen}
          onOpenChange={setIsOpen}
          className="flex w-full flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 before:content-['•'] before:text-[20px] before:text-gray-500">
              <p className="text-[13px] text-dark-text-primary">
                {t("callHistoryDetail.reportErrorSummary.template")}{" "}
                <b>{template.name}:</b>
              </p>
              <Button
                variant={"link"}
                className="px-0 text-blue-primary"
                onClick={() =>
                  handleViewReportError(template.template, template.summary)
                }
              >
                <p className="text-sm font-semibold whitespace-nowrap">
                  {t(
                    `callHistoryDetail.reportErrorSummary.templateStatus.false`
                  )}
                </p>
              </Button>
            </div>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="icon" className="size-8">
                <ChevronsUpDown />
                <span className="sr-only">Toggle</span>
              </Button>
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className="flex flex-col gap-2">
            <Tabs defaultValue="groundTruth">
              <TabsList>
                <TabsTrigger value="groundTruth">{t('callHistoryDetail.reportErrorSummary.groundTruth')}</TabsTrigger>
                <TabsTrigger value="AISummary">{t('callHistoryDetail.reportErrorSummary.aiSummary')}</TabsTrigger>
              </TabsList>
              <TabsContent value="groundTruth">
                <textarea
                  className={cn(
                    "h-52 w-full p-2.5 whitespace-pre-wrap rounded-md overflow-y-auto text-black bg-gray-50"
                  )}
                  style={{ resize: "none" }}
                  value={generateNodeListText(reportErrorList?.nodeErrors, (item) => item.newGroundTruth) || ""}
                  readOnly
                />
              </TabsContent>
              <TabsContent value="AISummary">
                <textarea
                  className={cn(
                    "h-52 w-full p-2.5 whitespace-pre-wrap rounded-md overflow-y-auto text-black bg-gray-50"
                  )}
                  style={{ resize: "none" }}
                  value={generateNodeListText(reportErrorList?.nodeErrors, (item) => item.rawGroundTruth) || ""}
                  readOnly
                />
              </TabsContent>
            </Tabs>
          </CollapsibleContent>
        </Collapsible>
      ) : (
        <div className="flex flex-wrap items-center gap-2 before:content-['•'] before:text-[20px] before:text-gray-500">
          <p className="text-[13px] text-dark-text-primary">
            {t("callHistoryDetail.reportErrorSummary.template")}{" "}
            <b>{template.name}:</b>
          </p>
          <p className="text-sm font-semibold whitespace-nowrap">
            {t(
              `callHistoryDetail.reportErrorSummary.templateStatus.${template.status}`
            )}
          </p>
        </div>
      )}
    </li>
  );
}

export default ReportErrorItem;
