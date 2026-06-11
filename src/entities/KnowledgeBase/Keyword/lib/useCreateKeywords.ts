import { useCreateKeywordsService } from "../service/createKeywordService";


export const useCreateKeywords = () => {

    const {
        mutateAsync,
        isPending,
        isSuccess,
    } = useCreateKeywordsService();


    return {
        mutateAsync,
        isPending,
        isSuccess,
    }
}