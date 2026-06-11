import { useState } from "react";
import { useEditCallSummaryService } from "../service/summaryService";
import { useRequestCallSummaryService } from "@/components/cm-working/transcriptions/service/getSummaryService";
import { type Summary } from "@/entities/Call/types";

export const ACTIVE_TAB = {
    SUMMARY: 'summary',
    HISTORY: 'history'
}

export const useSummaryContentAccordion = () => {
    const [activeTab, setActiveTab] = useState<string>(ACTIVE_TAB.SUMMARY);

    const [isEditSummary, setIsEditSummary] = useState<boolean>(false);

    const [isOpenConfirm, setIsOpenConfirm] = useState<boolean>(false);

    const [templateNotUsedSelected, setTemplateNotUsedSelected] = useState<string>('');
    const [templateUsedSelected, setTemplateUsedSelected] = useState<string>('');
    const [summaryIdSelected, setSummaryIdSelected] = useState<string>('');

    const [contentSummaryDisplay, setContentSummaryDisplay] = useState<string>('');
    const [summarySelected, setSummarySelected] = useState<Summary>()

    const {
        mutateAsync: mutateAsyncEditCallSummary,
        isPending: isLoadingEditCallSummary
    } = useEditCallSummaryService();

    const {
        mutateAsync: mutateAsyncRequestCallSummary,
        isPending: isLoadingRequestCallSummary
    } = useRequestCallSummaryService();


    return {
        activeTab,
        templateNotUsedSelected,
        templateUsedSelected,
        isEditSummary,
        contentSummaryDisplay,
        isOpenConfirm,
        summaryIdSelected,
        summarySelected,
        isLoadingRequestCallSummary,
        isLoadingEditCallSummary,
        
        setActiveTab,
        setTemplateNotUsedSelected,
        setTemplateUsedSelected,
        setIsEditSummary,
        setContentSummaryDisplay,
        setIsOpenConfirm,
        setSummaryIdSelected,
        setSummarySelected,
        mutateAsyncRequestCallSummary,
        mutateAsyncEditCallSummary,
    }
}