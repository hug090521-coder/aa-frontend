import { useSummaryTemplatesCombobox } from "@/entities/SummaryTemplate/service/summaryTemplateService";
import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import {
    type RequestCallSummaryResponse,
    type RequestCallSummaryState,
    useEditSummaryCMService,
    useRequestCallSummaryService,
} from "../service/getSummaryService";
import { useToast } from "@/hooks/use-toast";
import useTranslation from "@/utils/hooks/useTranslation";
import { onCopyText } from "@/utils/util";
import { type Summary } from "@/entities/Call/types";
import { getNodeIndexDisplay } from "@/entities/CallHistoryDetail/lib/utils";
import { Notification, toast } from "@/components/ui";
import { CALL_TYPE } from "@/entities/CallHistory/types";

type SummaryNode = {
    index: number;
    nodeName: string;
    summary: string;
    type: string;       // main (ý chính), other (các node khác)
}

type SummaryEditByTemplate = {
    summaryId: string;
    summaryNodes: SummaryNode[]
}

type CallSummaryNewContextProps = {
    summaries: Summary[];
    templateNotUsedSelected: string;
    templateUsedSelected: string;
    summaryIdSelected: string;
    templateNotUsedOptions: { value: string; label: string }[];
    templateUsedOptions: { value: string; label: string }[];
    isLoadingRequestCallSummary: boolean;
    isEditSummary: boolean;
    summaryEditByTemplates: SummaryEditByTemplate[];
    isLoadingEditSummaryCM: boolean;
    summaryNodesByTemplate: string;
    onCopy: (text: string) => void;
    setIsEditSummary: React.Dispatch<React.SetStateAction<boolean>>;
    setSummaries: React.Dispatch<React.SetStateAction<Summary[]>>;
    setTemplateNotUsedSelected: React.Dispatch<React.SetStateAction<string>>;
    setTemplateUsedSelected: React.Dispatch<React.SetStateAction<string>>;
    setSummaryIdSelected: React.Dispatch<React.SetStateAction<string>>;
    mutateAsyncRequestCallSummary: (body: RequestCallSummaryState) => Promise<RequestCallSummaryResponse>;
    setSummaryEditByTemplates: React.Dispatch<React.SetStateAction<SummaryEditByTemplate[]>>;
    onUpdateSummaryNode: (summaryId: string, nodeIndex: number, newContent: string) => void;
    onSaveSummary: () => Promise<void>;
    clearStateSummary: () => void;
}

export const CallSummaryNewContext = createContext<CallSummaryNewContextProps | undefined>(undefined)


export const CallSummaryNewProvider = ({
    children
}: { children: React.ReactNode; }
) => {
    const { t } = useTranslation();
    const { toast: shadcnToast } = useToast();

    const [summaries, setSummaries] = useState<Summary[]>([]);      // Danh sách tóm tắt đã lưu
    const [summaryEditByTemplates, setSummaryEditByTemplates] = useState<SummaryEditByTemplate[]>([]);      // Danh sách hiển thị và cho phép user chỉnh sửa

    const [isEditSummary, setIsEditSummary] = useState<boolean>(false);

    const [templateNotUsedSelected, setTemplateNotUsedSelected] = useState<string>('');
    const [templateUsedSelected, setTemplateUsedSelected] = useState<string>('');

    const [summaryIdSelected, setSummaryIdSelected] = useState<string>('');

    const {
        data: summaryTemplates,
    } = useSummaryTemplatesCombobox(CALL_TYPE.CALLIN);  // Cần sửa lại

    const {
        mutateAsync: mutateAsyncRequestCallSummary,
        isPending: isLoadingRequestCallSummary,
        error: errorRequestCallSummary,
    } = useRequestCallSummaryService();

    const {
        mutateAsync: mutateAsyncEditSummaryCM,
        isPending: isLoadingEditSummaryCM,
    } = useEditSummaryCMService();


    const templateNotUsedOptions = useMemo(() => {
        if (!summaryTemplates) {
            return [];
        }
        return summaryTemplates
            .filter(
                (template) =>
                    (summaries?.every(
                        (summary) => summary.summaryTemplateId !== template.id
                    ) && !template.deleted) ?? true
            )
            .map((template) => ({
                value: template.id,
                label: template.name,
            }));
    }, [summaries, summaryTemplates]);

    const templateUsedOptions = useMemo(() => {
        if (!summaries) {
            return [];
        }
        return summaries.map((summary) => ({
            value: summary.summaryTemplate?.id || "",
            label: summary.summaryTemplate?.name || "",
        }));
    }, [summaries]);

    const clearStateSummary = () => {
        setSummaries([]);
        setSummaryEditByTemplates([]);
        setTemplateNotUsedSelected('');
        setTemplateUsedSelected('');
        setSummaryIdSelected('');
        setIsEditSummary(false);
    }

    const onCopy = useCallback((text: string) => {
        onCopyText(text, shadcnToast, t);
    }, [t]);

    const onSaveSummary = async () => {
        const summaryEditByTemplate = summaryEditByTemplates.find((item) => item.summaryId === summaryIdSelected);
        if (!summaryEditByTemplate) {
            return;
        }

        const newSummary = summaryEditByTemplate.summaryNodes
            .map((node, index) => {
                const indexDisplay = getNodeIndexDisplay(summaryEditByTemplate.summaryNodes, index);
                const content = `${indexDisplay}${node.nodeName}:\n ${node.summary}`;
                return content;
            })
            .join("\n");

        await mutateAsyncEditSummaryCM({
            summaryId: summaryIdSelected,
            newSummary,
        });
        setIsEditSummary(false);
    };



    const summaryNodesByTemplate = useMemo(() => {
        return summaryEditByTemplates
            .filter(item => item.summaryId === summaryIdSelected)
            .map((item) => {
                return item.summaryNodes
                    .map((node, index) => {
                        const indexDisplay = getNodeIndexDisplay(item.summaryNodes, index);
                        const content = `${indexDisplay}${node.nodeName}:\n ${node.summary}`;
                        return content;
                    })
                    .join("\n");
            })
            .join("\n\n");
    }, [summaryEditByTemplates, summaryIdSelected]);

    // Update summary node content
    const onUpdateSummaryNode = useCallback((summaryId: string, nodeIndex: number, newContent: string) => {
        setSummaryEditByTemplates(prev =>
            prev.map(summaryTemplate => {
                if (summaryTemplate.summaryId === summaryId) {
                    return {
                        ...summaryTemplate,
                        summaryNodes: summaryTemplate.summaryNodes.map(node =>
                            node.index === nodeIndex
                                ? { ...node, summary: newContent }
                                : node
                        )
                    };
                }
                return summaryTemplate;
            })
        );
    }, []);


    useEffect(() => {
        const summary = summaries.find(
            (item) => item.summaryTemplateId === templateUsedSelected
        );
        setSummaryIdSelected(summary?.id || "");
    }, [templateUsedSelected, summaries]);


    useEffect(() => {
        if (errorRequestCallSummary) {
            const dataErrors = errorRequestCallSummary?.response.errors[0].data;
            toast.push(
                <Notification
                    // title={t("errors.title")}
                    type={"danger"}
                >
                    {t(`errors.${errorRequestCallSummary?.response.errors[0].code}`, {
                        name: dataErrors?.name,
                        groupName: dataErrors?.groupName,
                    })}
                </Notification>
            );
        }
    }, [errorRequestCallSummary])

    return (
        <CallSummaryNewContext.Provider
            value={{
                summaries,
                templateNotUsedSelected,
                templateUsedSelected,
                summaryIdSelected,
                templateNotUsedOptions,
                templateUsedOptions,
                isLoadingRequestCallSummary,
                isEditSummary,
                summaryEditByTemplates,
                isLoadingEditSummaryCM,
                summaryNodesByTemplate,

                onCopy,
                setIsEditSummary,
                setSummaries,
                setTemplateNotUsedSelected,
                setTemplateUsedSelected,
                setSummaryIdSelected,
                mutateAsyncRequestCallSummary,
                setSummaryEditByTemplates,

                onUpdateSummaryNode,
                onSaveSummary,
                clearStateSummary,
            }}
        >
            {children}
        </CallSummaryNewContext.Provider>
    )
}