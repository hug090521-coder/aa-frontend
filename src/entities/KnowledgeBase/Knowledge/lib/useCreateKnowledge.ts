import { useCreateKnowledgeService } from "../service/createKnowledgeService";


export const useCreateKnowledge = () => {

    const {
        mutateAsync,
        isPending,
        isSuccess,
    } = useCreateKnowledgeService();


    return {
        mutateAsync,
        isPending,
        isSuccess,
    }
}