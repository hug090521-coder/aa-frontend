import { useEditTopicService } from "../service/editTopicService";


export const useEditTopic = () => {

    const {
        mutateAsync,
        isPending,
        isSuccess,
    } = useEditTopicService();


    return {
        mutateAsync,
        isPending,
        isSuccess,
    }
}