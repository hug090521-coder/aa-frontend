import { useDeleteTopicService } from "../service/deleteTopicService";


export const useDeleteTopic = () => {

    const {
        mutateAsync,
        isPending,
        isSuccess,
    } = useDeleteTopicService();


    return {
        mutateAsync,
        isPending,
        isSuccess,
    }
}