import { useCallback, useMemo } from "react";
import { Button } from "@/components/shadcn/button";
import { Copy, Loader2 } from "lucide-react";
import { LiaEdit } from "react-icons/lia";
import { Combobox } from "@/components/shared/Combobox";
import { ComboboxSummaryAsked } from "./components/ComboboxSummaryAsked";
import { MdCheck } from "react-icons/md";
import { cn } from "@/lib/utils";
import { EmptySummary } from "./components/EmptySummary";
import { useCallSummaryNew } from "./lib/useCallSummaryNew";
import { errorHandler } from "@/helpers/errorHandler";
import useTranslation from "@/utils/hooks/useTranslation";
import { getNodeIndexDisplay } from "@/entities/CallHistoryDetail/lib/utils";

export interface Props {
    callId: string;
    canSummary: boolean;
}

export const CallSummaryNew = ({
    callId,
    canSummary,
}: Props) => {
    const { t } = useTranslation();

    const {
        templateNotUsedSelected,
        templateNotUsedOptions,
        templateUsedOptions,
        templateUsedSelected,
        isEditSummary,
        summaryEditByTemplates,
        summaryIdSelected,
        isLoadingRequestCallSummary,
        isLoadingEditSummaryCM,
        summaryNodesByTemplate,

        setIsEditSummary,
        setSummaries,
        setTemplateUsedSelected,
        setTemplateNotUsedSelected,
        mutateAsyncRequestCallSummary,
        setSummaryEditByTemplates,
        onCopy,

        onUpdateSummaryNode,
        onSaveSummary,
    } = useCallSummaryNew();


    const handleRequestSummary = async () => {
        try {
            const { requestCallSummary } = await mutateAsyncRequestCallSummary({
                callId: callId,
                summaryTemplateId: templateNotUsedSelected,
            });

            if (!requestCallSummary) {
                return;
            }
            // setSummaryHistory(prev => [...prev, {
            //     id: requestCallSummary.id,
            //     action: 'create',
            //     summaryTemplateId: requestCallSummary.summaryTemplateId,
            // }])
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
                        type: item.type,
                        summary: item.display || "",
                    })) || [],
                }
            ]);
            setTemplateNotUsedSelected("");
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


    // Hàm click: truyền lineIndex & text trực tiếp
    const handleSpanClick = useCallback(
        (lineIndex: number, text: string) => {
            onCopy(text);
        },
        []
    );

    // Render từng dòng thành React elements thay vì chuỗi HTML
    const renderSummaryLines = (text: string) => {
        return text
            .split('\n')
            .map((line, lineIndex) => {
                const regex = /^([・＊*]\s*[^:]*:)(.*)$/;
                const match = line.match(regex);
                if (match) {
                    const head = match[1];
                    const tail = match[2];
                    const trimmed = tail.trim();
                    if (!trimmed) return (
                        <div key={lineIndex}>{head}</div>
                    );
                    return (
                        <div key={lineIndex}>
                            {head}
                            <span
                                className="hover:bg-gray-200"
                                title={t("cmWorking.summary.clickToCopy")}
                                data-line={lineIndex}
                                onClick={() => handleSpanClick(lineIndex, trimmed)}
                            >
                                {trimmed}
                            </span>
                        </div>
                    );
                }
                // Dòng không khớp pattern
                return <div key={lineIndex}>{line}</div>;
            });
    };

    const isDisableSummary = useMemo(() => {
        return !templateNotUsedSelected
            || isLoadingRequestCallSummary
            || summaryEditByTemplates.length >= 3
            || !canSummary;
    }, [templateNotUsedSelected, isLoadingRequestCallSummary, summaryEditByTemplates, canSummary]);


    return (
        <div className="flex-1 flex flex-col w-full h-full px-2 gap-1 pb-2">
            <div className="flex items-center justify-center gap-2 w-full">
                <Combobox
                    options={templateNotUsedOptions}
                    selected={templateNotUsedSelected}
                    setSelected={setTemplateNotUsedSelected}
                    placeholder={t("cmWorking.summary.selectTemplatePlaceholder")}
                />
                <Button
                    variant="primary"
                    className="text-[#FFFFFF]"
                    size={"default"}
                    disabled={isDisableSummary}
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
                    {isEditSummary && summaryEditByTemplate &&
                        <div className={cn("h-[calc(100vh-446px)] border-2 border-gray-200 rounded-md  text-black ")} >
                            <div className="flex-1 h-full p-2.5 space-y-3 overflow-y-auto ">
                                {summaryEditByTemplate.summaryNodes.map((item, index) => {
                                    const indexDisplay = getNodeIndexDisplay(summaryEditByTemplate.summaryNodes, index);
                                    return (
                                        <div key={index} >
                                            <div className="flex items-center justify-between">
                                                <p className="font-semibold text-black flex-1">
                                                    {indexDisplay}{item.nodeName}:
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
                                    )
                                })}
                            </div>
                        </div>
                    }
                    {!isEditSummary && summaryEditByTemplate &&
                        <div className={cn("h-[calc(100vh-446px)] border-2 border-gray-200 rounded-md  text-black")} >
                            <div className="flex-1 h-full p-2.5 space-y-3 overflow-y-auto ">
                                {summaryEditByTemplate.summaryNodes.map((item, index) => {
                                    const indexDisplay = getNodeIndexDisplay(summaryEditByTemplate.summaryNodes, index);
                                    return (
                                        <div key={index} >
                                            <div className="flex items-center justify-between">
                                                <p className="font-semibold text-black flex-1">
                                                    {indexDisplay}{item.nodeName}:
                                                </p>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="ml-2 flex-shrink-0"
                                                    onClick={() => onCopy(`${indexDisplay}${item.nodeName}:\n${item.summary}`)}
                                                >
                                                    <Copy className="h-4 w-4" />
                                                </Button>
                                            </div>
                                            <div className="whitespace-pre-wrap text-gray-700">
                                                {renderSummaryLines(item.summary)}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    }
                    <div className="flex justify-start  gap-1">
                        <Button
                            className="border bg-[#FFFFFF] text-[#18181B] hover:bg-blue-500 hover:text-white "
                            onClick={() => onCopy(summaryNodesByTemplate)}
                        >
                            <Copy />
                            {t("cmWorking.summary.btnCopy")}
                        </Button>
                        <Button
                            className={cn(
                                isEditSummary && "border bg-blue-600 text-white",
                                !isEditSummary && "border bg-[#FFFFFF] text-[#18181B] hover:bg-blue-500 hover:text-white "
                            )}
                            onClick={() => {
                                if (isEditSummary) {
                                    onSaveSummary();
                                } else {
                                    setIsEditSummary(true);
                                }
                            }}
                            disabled={isLoadingEditSummaryCM}
                        >
                            {isEditSummary
                                ? <>
                                    {isLoadingEditSummaryCM
                                        ? <Loader2 className="animate-spin" />
                                        : <><MdCheck />  {t("cmWorking.summary.btnSave")}</>}
                                </>
                                : <><LiaEdit /> {t("cmWorking.summary.btnEdit")}</>
                            }
                        </Button>
                    </div>
                </>
                : <EmptySummary />
            }
        </div >
    );
};




