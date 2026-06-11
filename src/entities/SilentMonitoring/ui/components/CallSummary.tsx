import { useEffect, useMemo } from "react";
import { Button } from "@/components/shadcn/button";
import { Copy, Loader2 } from "lucide-react";
import { Combobox } from "@/components/shared/Combobox";
import { cn } from "@/lib/utils";
import { errorHandler } from "@/helpers/errorHandler";
import useTranslation from "@/utils/hooks/useTranslation";
import { useCallSummaryNew } from "@/components/cm-working/transcriptions/lib/useCallSummaryNew";
import { ComboboxSummaryAsked } from "@/components/cm-working/transcriptions/components/ComboboxSummaryAsked";
import { EmptySummary } from "./CallSummary/EmptySummary";
import { useSilentMonitoring } from "../../lib/useSilentMonitoring";
import { type Call } from "@/entities/Call/types";

export interface Props {
    call: Call,
}

export const CallSummary = ({ call }: Props) => {
    const { t } = useTranslation();
    const callId = call.id;

    const {
        templateNotUsedSelected,
        templateNotUsedOptions,
        templateUsedOptions,
        templateUsedSelected,
        isEditSummary,
        summaryEditByTemplates,
        summaryIdSelected,
        isLoadingRequestCallSummary,

        setSummaries,
        setTemplateUsedSelected,
        setTemplateNotUsedSelected,
        mutateAsyncRequestCallSummary,
        setSummaryEditByTemplates,
        onCopy,
    } = useCallSummaryNew();

    const {
        mutateAsyncEndSessionCall,
        isLoadingEndSessionCall,
    } = useSilentMonitoring();


    const handleRequestSummary = async () => {
        try {
            const { requestCallSummary } = await mutateAsyncRequestCallSummary({
                callId: callId,
                summaryTemplateId: templateNotUsedSelected,
            });

            if (!requestCallSummary) {
                return;
            }

            setSummaries((prev) => [
                ...prev,
                {
                    id: requestCallSummary.id,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    callId: requestCallSummary.callId,
                    summaryTemplateId: requestCallSummary.summaryTemplateId,
                    summary: '',
                    metadata: requestCallSummary.metadata,
                    summaryTemplate: requestCallSummary.summaryTemplate,
                }
            ]);
            setSummaryEditByTemplates((prev) => [
                ...prev,
                {
                    summaryId: requestCallSummary.id,
                    summaryNodes: requestCallSummary.metadata.map((item: any, index: number) => ({
                        index,
                        nodeName: item.nodeName,
                        summary: item.display || "",
                    })) || [],
                }
            ]);
            setTemplateUsedSelected(requestCallSummary.summaryTemplateId);
        } catch (error) {
            errorHandler(error);
        }
    };


    const summaryEditByTemplate = useMemo(() => {
        const template = summaryEditByTemplates.find((summary) => summary.summaryId === summaryIdSelected);
        if (!template) {
            return null;
        }
        return template;
    }, [summaryEditByTemplates, summaryIdSelected]);


    // init data
    useEffect(() => {
        if (!call || !call.summaries || call.summaries.length === 0) {
            return;
        }
        setSummaries(call.summaries || []);
        setSummaryEditByTemplates(call.summaries?.map((summary) => ({
            summaryId: summary.id,
            summaryNodes: summary.metadata.map((item: any, index: number) => ({
                index,
                nodeName: item.nodeName,
                summary: item.display || "",
            })) || [],
        })) || []);
        setTemplateUsedSelected(call.summaries[0].summaryTemplateId || "");
    }, [call]);

    return (
        <div className="flex-1 flex flex-col justify-between w-full h-full gap-1">
            <div className="flex items-center justify-center gap-2 w-full">
                <Combobox
                    options={templateNotUsedOptions}
                    selected={templateNotUsedSelected}
                    setSelected={setTemplateNotUsedSelected}
                    placeholder={t("cmWorking.summary.selectTemplatePlaceholder")}
                    className="h-[34px]"
                />
                <Button
                    variant="primary"
                    className="text-white"
                    size={"sm"}
                    disabled={!templateNotUsedSelected || isLoadingRequestCallSummary}
                    onClick={() => handleRequestSummary()}
                >
                    {isLoadingRequestCallSummary
                        ? <Loader2 className="animate-spin" />
                        : t("cmWorking.summary.btnSummary")}
                </Button>
            </div>
            {templateUsedOptions?.length > 0
                ? <>
                    <div className="flex gap-1 items-center justify-start text-black">
                        <p className="w-fit">
                            {t("cmWorking.summary.selectTemplateLabel")}:
                        </p>
                        <ComboboxSummaryAsked
                            options={templateUsedOptions}
                            selected={templateUsedSelected}
                            setSelected={setTemplateUsedSelected}
                            placeholder={t("cmWorking.summary.selectTemplatePlaceholder")}
                        />
                    </div>
                    {/* {isEditSummary && summaryEditByTemplate &&
                        <div className={cn("h-[calc(100vh-500px)] border-2 border-gray-200 rounded-md  text-black ")} >
                            <div className="flex-1 h-full p-2.5 space-y-3 overflow-y-auto ">
                                {summaryEditByTemplate.summaryNodes.map((item, index) => (
                                    <div key={index} >
                                        <div className="flex items-center justify-between">
                                            <p className="font-semibold text-black flex-1">
                                                {index + 1}. {item.nodeName}:
                                            </p>
                                        </div>
                                        <textarea
                                            className={cn(" w-full p-2 rounded-md border border-gray-200 whitespace-pre-wrap overflow-y-auto bg-gray-50 focus:border-gray-600 focus:outline-none ")}
                                            style={{ resize: "none" }}
                                            value={item.summary}
                                            rows={4}
                                            onChange={(e) => onUpdateSummaryNode(
                                                summaryEditByTemplate.summaryId,
                                                item.index,
                                                e.target.value
                                            )}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    } */}
                    {!isEditSummary && summaryEditByTemplate &&
                        <div className={cn("h-[calc(100vh-600px)] border-2 border-gray-200 rounded-md  text-black")} >
                            <div className="flex-1 h-full p-2.5 space-y-3 overflow-y-auto ">
                                {summaryEditByTemplate.summaryNodes.map((item, index) => (
                                    <div key={index} >
                                        <div className="flex items-center justify-between">
                                            <p className="font-semibold text-black flex-1">
                                                {index + 1}. {item.nodeName}:
                                            </p>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="ml-2 flex-shrink-0"
                                                onClick={() => onCopy(`${index + 1}. ${item.nodeName}:\n${item.summary}`)}
                                            >
                                                <Copy className="h-4 w-4" />
                                            </Button>
                                        </div>
                                        <div className="whitespace-pre-wrap text-gray-700">
                                            {item.summary}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    }
                </>
                : <EmptySummary />
            }
            <Button
                variant="primary"
                className="text-white w-full -mb-4"
                disabled={isLoadingEndSessionCall}
                onClick={() => mutateAsyncEndSessionCall(callId)}
            >
                {t("cmWorking.callStatusModal.endCall")}
            </Button>
        </div >
    );
};




