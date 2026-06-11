import { graphClient } from "@/services/graphql/graphqlClient";

import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { DELETE_TOPIC } from "./gql";
import { topicsQueryKey } from "./topicService";

export const deleteTopicById = async (topicId: string) => {
    const response = await graphClient.request(DELETE_TOPIC, {
        topicId,
    });
    return response;
};

export const useDeleteTopicService = (): UseMutationResult<
    unknown,
    unknown,
    string
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (topicId) => deleteTopicById(topicId),
        onSettled: () => {
            queryClient.invalidateQueries({
                queryKey: [topicsQueryKey],
                refetchType: 'active',
            });
        },
    });
};