import { useEditKeywordsService } from "../service/editKeywordService";


export const useEditKeywords = () => {

    const {
        mutateAsync,
        isPending,
        isSuccess,
    } = useEditKeywordsService();


    return {
        mutateAsync,
        isPending,
        isSuccess,
    }
}