import { useCreateTopicService } from "../service/createTopicService";


export const useCreateTopic = () => {

    const {
        mutateAsync,
        isPending,
        isSuccess,
    } = useCreateTopicService();


    return {
        mutateAsync,
        isPending,
        isSuccess,
    }
}