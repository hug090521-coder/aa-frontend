import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Loader2 } from "lucide-react";
import { AutosizeTextarea } from "@/components/shadcn/autoresize-textarea";
import { Button } from "@/components/shadcn/button";
import { Checkbox } from "@/components/shadcn/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/shadcn/dialog";
import { Label } from "@/components/shadcn/label";
import { DialogClose } from "@radix-ui/react-dialog";

import { type Summary } from "@/entities/Call/types";
import { generateNodeListText } from "@/entities/CallHistoryDetail/lib/utils";
import { useCreateSummaryReport } from "@/entities/CallHistoryDetail/service/summary-report/summaryReportService";
import { type SummaryTemplate } from "@/entities/SummaryTemplate/types";
import { errorHandler } from "@/helpers/errorHandler";
import { cn } from "@/lib/utils";
import { Notification, toast } from "@/components/ui";

type Props = {
  open: boolean;
  children?: React.ReactNode;
  callId: string;
  templateSelected?: SummaryTemplate;
  summary?: Summary;
  readonly?: boolean;
  reportError?: TSummaryReport;
  onOpenChange: (open: boolean) => void;
};

type ReportDataItem = {
  nodeName: string;
  inputValue: string;
  checked: boolean;
  hasError: boolean;
  wasTouched: boolean;
};

function ReportErrorSummaryModal({
  open,
  children,
  callId,
  templateSelected,
  summary,
  reportError,
  readonly = false,
  onOpenChange,
}: Props) {
  const { t } = useTranslation();
  const { mutateAsync: createSummaryReport } = useCreateSummaryReport();
  const [selectRequired, setSelectRequired] = useState("");
  const [reportData, setReportData] = useState<ReportDataItem[]>([]);
  const [loading, setLoading] = useState(false);

  const parseContentToArray = (
    content: string,
    nodeDataList: { nodeName: string; type: string }[]
  ): { nodeName: string; display: string; type: string }[] => {
    const nodeTypeMap = new Map(nodeDataList.map(({ nodeName, type }) => [nodeName, type]));
    
    return content
      .split(/\n\n/) // tách theo dòng trống
      .map((section) => {
        const match = section.match(/^(?:\d+\.\s*)?(.+?):\n([\s\S]*)$/);
        if (!match) return null;

        const nodeName = match[1].trim();
        const display = match[2].trim();
        const type = nodeTypeMap.get(nodeName);

        if (!type) return null; // nodeName không tồn tại trong danh sách

        return { nodeName, display, type };
      })
      .filter((item): item is { nodeName: string; display: string; type: string } => !!item);
  };

  const handleSendReport = async () => {
    let hasError = false;

    const formData = reportData.map((item) => {
      const shouldError =
        item.checked && (!item.wasTouched || item.inputValue.trim() === "");

      if (shouldError) hasError = true;

      return {
        ...item,
        hasError: shouldError,
      };
    });

    const prevReportHasError = reportError?.nodeErrors && reportError.nodeErrors.some(node => node.error)
    const notSelected = reportData.every((item) => item.checked === false);
    if (notSelected && !prevReportHasError)
      return setSelectRequired(
        t("callHistoryDetail.reportErrorModal.required")
      );
    else setSelectRequired("");

    if (hasError) {
      setReportData(formData);
      return;
    }

    const sourceArray = summary?.summary // Lấy summary nếu có, không thì lấy metadata
      ? parseContentToArray(
          summary.summary,
          summary?.metadata?.map((node: any) => ({ 
            nodeName: node.nodeName,
            type: node.type
          }))
        )
      : summary?.metadata || [];

    const newContent = generateNodeListText(sourceArray, (item, index) => {
      const newData = formData[index];

      // Nếu có check vào lỗi thì sẽ lấy groundTruth mới, không thì lấy nội dung cũ
      if (newData?.checked) {
        return newData.inputValue
      } else if (reportError && reportError.nodeErrors[index].error) {
        // Trường hợp node trước đó bị tick lỗi nhưng lần này bỏ -> update content summary thành nội dung GenAI
        return reportError.nodeErrors[index].rawGroundTruth
      } else {
        // Trường hợp node trước đó chưa bị tick lỗi -> giữ nội dung chỉnh sửa gần nhất
        return item.display
      }
      // Update theo bug TYO-986
    });

    // tiếp tục xử lý gửi báo cáo
    const summaryReportData: TCreateSummaryReportInput = {
      summaryId: summary?.id || "",
      callId,
      templateId: templateSelected?.id || "",
      newContent,
      nodeErrors: JSON.stringify(
        formData.map((item, idx) => ({
          nodeName: item.nodeName,
          error: item.checked,
          type: summary?.metadata[idx]?.type,
          rawGroundTruth: summary?.metadata[idx]?.display,
          newGroundTruth: item.checked
            ? item.inputValue
            : summary?.metadata[idx]?.display, // Nếu không check thì gửi groundTruth như cũ
        }))
      ),
    };

    createSummaryReport(summaryReportData)
      .then(() => {
        toast.push(
          <Notification
              // title={t("callHistoryDetail.reportErrorModal.createSuccessTitle")}
              type={"success"}
          >
            {t("callHistoryDetail.reportErrorModal.createSuccess")}
          </Notification>
        );
        handleOpenChange(false);
      })
      .catch((e) => errorHandler(e))
      .finally(() => setLoading(false));
  };

  const getInitialReportData = () => {
    return (
      summary?.metadata.map((item: any) => ({
        nodeName: item.nodeName,
        inputValue: item.display,
        checked: false,
        hasError: false,
        wasTouched: false,
      })) || []
    );
  };

  const handleOpenChange = (isOpen: boolean) => {
    onOpenChange(isOpen);
    if (!isOpen) {
      setReportData(getInitialReportData()); // reset trạng thái khi đóng
    }
  };

  useEffect(() => {
    if (summary?.metadata) {
      setReportData(
        summary.metadata.map((item: any) => ({
          nodeName: item.nodeName,
          inputValue: item.display,
          checked:
            reportError?.nodeErrors.find(
              (node) => node.nodeName === item.nodeName
            )?.error || false,
          hasError: false,
        }))
      );
    }
  }, [summary]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh]">
        <div className="max-h-[calc(80vh-50px)] space-y-4">
          <DialogHeader>
            <DialogTitle>
              {t("callHistoryDetail.reportErrorModal.title")}
            </DialogTitle>
          </DialogHeader>
          <div className="max-h-[calc(80vh-125px)]">
            <p className="text-base text-dark-text-primary">
              {t("callHistoryDetail.reportErrorModal.templateName")}:{" "}
              <b>{templateSelected?.name}</b>
            </p>
            <div className="mt-3 pr-1 space-y-4 max-h-[calc(80vh-172px)] overflow-auto">
              {reportData.map((data: any, index: number) => (
                <div
                  key={index}
                  className={`space-y-3 border rounded-md p-3 ${
                    data.hasError ? "border-red-500" : ""
                  }`}
                >
                  <div className="flex gap-2 items-center">
                    <Checkbox
                      id={`error-checkbox-${index}`}
                      disabled={readonly}
                      className="size-4"
                      checked={data.checked}
                      onCheckedChange={(checked) => {
                        const updated = [...reportData];
                        updated[index].checked = checked as boolean;
                        setReportData(updated);
                      }}
                    />
                    <Label htmlFor={`error-checkbox-${index}`} className="text-sm font-semibold text-dark-text-primary">
                      {data.nodeName}
                    </Label>
                  </div>
                  <div className="flex flex-col gap-2">
                    <AutosizeTextarea
                      readOnly={readonly}
                      name={data.nodeName}
                      className={cn(data.hasError ? "border-red-500" : "")}
                      placeholder="Expectation/Ground-Truth"
                      value={data.inputValue}
                      onChange={(e) => {
                        const updated = [...reportData];
                        updated[index].inputValue = e.target.value;
                        updated[index].wasTouched =
                          e.target.value !== summary?.metadata[index]?.display;
                        updated[index].hasError = false; // reset lỗi nếu đang chỉnh sửa
                        setReportData(updated);
                      }}
                      maxHeight={160}
                    />
                    {data.hasError && (
                      <p className="text-sm text-red-500">
                        {t(
                          "callHistoryDetail.reportErrorModal.errorDescription"
                        )}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {selectRequired && (
              <p className="text-[#EF4444] text-right">{selectRequired}</p>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">
                {t(readonly ? "callHistoryDetail.reportErrorModal.closeReadOnlyModal" : "common.cancel")}
              </Button>
            </DialogClose>
            {!readonly && (
              <Button
                type="button"
                className="bg-blue-primary"
                onClick={handleSendReport}
              >
                {loading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  t("callHistoryDetail.reportErrorModal.btnReportAndEdit")
                )}
              </Button>
            )}
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ReportErrorSummaryModal;
