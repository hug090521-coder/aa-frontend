import { type Summary } from "@/entities/Call/types";
import { type SummaryTemplate } from "@/entities/SummaryTemplate/types";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import ReportErrorSummaryModal from "./components/ReportErrorSummaryModal";
import ReportErrorItem from "./components/ReportErrorItem";

type Props = {
  callId: string;
  templateList: SummaryTemplate[];
  errorReportList: TSummaryReport[];
  summaries: Summary[];
};

type TemplateStatus = "true" | "false" | "notUsed";

export type SummaryTemplateWithStatus = SummaryTemplate & {
  summary: Summary | null;
  template: SummaryTemplate;
  status: TemplateStatus;
  errorReport: TSummaryReport | null;
};

function ReportErrorSummaryContent({
  callId,
  templateList,
  errorReportList,
  summaries,
}: Props) {
  const [openReportError, setOpenReportError] = useState(false);
  const [templateSelected, setTemplateSelected] = useState<SummaryTemplate>();
  const [summarySelected, setSummarySelected] = useState<Summary | null>();

  function getTemplateStatuses(
    templateList: SummaryTemplate[],
    summaries: Summary[],
    errorReportList: TSummaryReport[]
  ): SummaryTemplateWithStatus[] {
    return templateList.map((template) => {
      const summary =
        summaries.find((s) => s.summaryTemplateId === template.id) || null;
      const reportsForTemplate = errorReportList.filter(
        (report) => report.templateId === template.id
      );

      let status: TemplateStatus;

      if (!summary) {
        status = "notUsed";
      } else {
        const hasError = reportsForTemplate.some((report) =>
          report.nodeErrors?.some((node) => node.error)
        );
        status = hasError ? "false" : "true";
      }

      return {
        ...template,
        summary,
        template,
        status,
        errorReport: reportsForTemplate.length > 0 ? reportsForTemplate[0] : null,
      };
    });
  }

  function handleViewReportError(
    template: SummaryTemplate,
    summary: Summary | null
  ) {
    setTemplateSelected(template);
    setSummarySelected(summary);
    setOpenReportError(true);
  }

  const filteredTemplateList = templateList.filter((template) => {
    if (!template.deleted) return true;

    const hasReport = errorReportList.some(
      (report) => report.templateId === template.id
    );

    return hasReport;
  });

  const templatesWithStatus = getTemplateStatuses(
    filteredTemplateList,
    summaries,
    errorReportList
  );

  return (
    <>
      <ul className="space-y-3">
        {templatesWithStatus.map((template) => (
          <ReportErrorItem
            key={template.id}
            template={template}
            reportErrorList={template.errorReport ?? undefined}
            handleViewReportError={handleViewReportError}
          />
        ))}
      </ul>
      <ReportErrorSummaryModal
        readonly
        open={openReportError}
        callId={callId}
        templateSelected={templateSelected}
        summary={summarySelected ?? undefined}
        reportError={errorReportList.find(
          (report) => report.templateId === templateSelected?.id
        )}
        onOpenChange={setOpenReportError}
      />
    </>
  );
}

export default ReportErrorSummaryContent;
