import { useEditKnowledgeService } from "../service/editKnowledgeService";


export const useEditKnowledge = () => {

    const {
        mutateAsync,
        isPending,
        isSuccess,
    } = useEditKnowledgeService();


    return {
        mutateAsync,
        isPending,
        isSuccess,
    }
}