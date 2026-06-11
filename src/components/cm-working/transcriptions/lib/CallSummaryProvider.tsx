import { useSummaryTemplatesCombobox } from "@/entities/SummaryTemplate/service/summaryTemplateService";
import type { SummaryTemplate } from "@/entities/SummaryTemplate/types";
import { createContext, useCallback, useEffect, useState } from "react";
import {
    type RequestCallSummaryResponse,
    type RequestCallSummaryState,
    type SaveCallSummaryState,
    useRequestCallSummaryService,
    useSaveCallSummaryService
} from "../service/getSummaryService";
import { errorHandler } from "@/helpers/errorHandler";
import { useToast } from "@/hooks/use-toast";
import useTranslation from "@/utils/hooks/useTranslation";
import { onCopyText } from "@/utils/util";
import { PermissionCode } from "@/@types/users";
import { usePermissions } from "@/hooks/usePermissions";
import { CALL_TYPE } from "@/entities/CallHistory/types";

type CallSummaryContextProps = {
    summaryTemplates: SummaryTemplate[] | undefined
    transcripts: any,
    setTranscripts: React.Dispatch<React.SetStateAction<any>>,
    summaryTemplatesAsked: any,
    setSummaryTemplatesAsked: React.Dispatch<React.SetStateAction<SummaryTemplatesAsked[]>>,
    handleRequestCallSummary: (body: RequestCallSummaryState) => Promise<RequestCallSummaryResponse>,
    isLoadingRequestCallSummary: boolean,
    handleSaveCallSummary: (body: SaveCallSummaryState) => Promise<any>,
    isLoadingSaveCallSummary: boolean,

    summaryTemplateSelected: string,
    setSummaryTemplateSelected: React.Dispatch<React.SetStateAction<string>>,
    summaryTemplateAskedSelected: string,
    setSummaryTemplateAskedSelected: React.Dispatch<React.SetStateAction<string>>,
    contentsSummaryTemplateAskedSelected: DataExtract[],
    setContentsSummaryTemplateAskedSelected: React.Dispatch<React.SetStateAction<DataExtract[]>>,
    summaryContentEditQuillValue: string,
    setSummaryContentEditQuillValue: React.Dispatch<React.SetStateAction<string>>,
    summaryDisplay: string,
    setSummaryDisplay: React.Dispatch<React.SetStateAction<string>>,
    summaryIdSelected: string,
    setSummaryIdSelected: React.Dispatch<React.SetStateAction<string>>,

    clearStateSummary: () => void
    onCopy: (text: string) => void,

    hasCreateSummaryPermission: boolean,
    hasEditSummaryPermission: boolean,
}

export const CallSummaryContext = createContext<CallSummaryContextProps | undefined>(undefined)

// Danh sach mẫu tóm tắt đã lựa chọn để hỏi genAI
export type SummaryTemplatesAsked = {
    id: string,
    name: string,
    contents: DataExtract[],
    summaryId: string,      // id của tóm tắt đã lưu
}

export type DataExtract = {
    nodeName: string,
    dataExtracts: {
        // question: string,
        // answer: string,
        // verification: string
        display: string
    }
}


export const CallSummaryProvider = ({
    children
}: { children: React.ReactNode; }
) => {
    const { t } = useTranslation();
    const { toast } = useToast();
    const { hasPermission } = usePermissions();
    const hasCreateSummaryPermission: boolean = hasPermission(PermissionCode.CREATE_SUMMARY)
    const hasEditSummaryPermission: boolean = hasPermission(PermissionCode.EDIT_SUMMARY)

    const [transcripts, setTranscripts] = useState<any>();
    const [summaryTemplatesAsked, setSummaryTemplatesAsked] = useState<SummaryTemplatesAsked[]>([]);

    const [summaryTemplateSelected, setSummaryTemplateSelected] = useState<string>('');
    const [summaryTemplateAskedSelected, setSummaryTemplateAskedSelected] = useState<string>('');
    const [contentsSummaryTemplateAskedSelected, setContentsSummaryTemplateAskedSelected] = useState<DataExtract[]>([]);

    const [summaryContentEditQuillValue, setSummaryContentEditQuillValue] = useState('');

    const [summaryDisplay, setSummaryDisplay] = useState('');
    const [summaryIdSelected, setSummaryIdSelected] = useState<string>('');


    const {
        data: summaryTemplates,
    } = useSummaryTemplatesCombobox(CALL_TYPE.CALLIN);

    const {
        mutateAsync: handleRequestCallSummary,
        isPending: isLoadingRequestCallSummary,
        error: errorRequestCallSummary,
    } = useRequestCallSummaryService();

    const {
        mutateAsync: handleSaveCallSummary,
        isPending: isLoadingSaveCallSummary
    } = useSaveCallSummaryService();

    const clearStateSummary = () => {
        setSummaryDisplay('');
        setContentsSummaryTemplateAskedSelected([]);
        setSummaryTemplateAskedSelected('');
        setSummaryTemplatesAsked([]);
        setSummaryTemplateSelected('');
        setSummaryIdSelected('')
    }

    const onCopy = useCallback((text: string) => {
        onCopyText(text, toast, t);
    }, [t]);


    useEffect(() => {
        if (errorRequestCallSummary) {
            errorHandler(errorRequestCallSummary);
        }
    }, [errorRequestCallSummary])

    return (
        <CallSummaryContext.Provider
            value={{
                summaryTemplates,
                transcripts,
                setTranscripts,
                summaryTemplatesAsked,
                setSummaryTemplatesAsked,
                handleRequestCallSummary,
                isLoadingRequestCallSummary,

                // 
                summaryTemplateSelected,
                setSummaryTemplateSelected,
                summaryTemplateAskedSelected,
                setSummaryTemplateAskedSelected,
                contentsSummaryTemplateAskedSelected,
                setContentsSummaryTemplateAskedSelected,

                summaryContentEditQuillValue,
                setSummaryContentEditQuillValue,

                handleSaveCallSummary,
                isLoadingSaveCallSummary,

                summaryDisplay,
                setSummaryDisplay,

                clearStateSummary,
                onCopy,

                summaryIdSelected,
                setSummaryIdSelected,

                hasCreateSummaryPermission,
                hasEditSummaryPermission
            }}
        >
            {children}
        </CallSummaryContext.Provider>
    )
}