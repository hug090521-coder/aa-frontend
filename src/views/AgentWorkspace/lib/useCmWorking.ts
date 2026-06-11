import { useMemo } from "react";
import { type AIChecklistOnCall } from "@/components/cm-working/ai-checklist/types";
import { useAIChecklistsActive } from "@/entities/AIChecklist/service/aiChecklistService";
import { CALL_TYPE } from "@/entities/CallHistory/types";


export const useCmWorking = () => {
    // const {
    //     data: aiChecklistsActive,
    // } = useAIChecklistsActive(CALL_TYPE.CALLIN);

    // // Chỉ dùng để hiển thị khi CM đang rảnh
    // const aiChecklistsActiveCurrent = useMemo<AIChecklistOnCall[]>(() => {
    //     if (!aiChecklistsActive) {
    //         return [];
    //     }
    //     return aiChecklistsActive.map(item => ({
    //         id: item.id,
    //         name: item.name,
    //         completed: false,
    //         order: item.order,
    //     }))
    // }, [aiChecklistsActive])

    return {
        aiChecklistsActiveCurrent: [],
    }
}