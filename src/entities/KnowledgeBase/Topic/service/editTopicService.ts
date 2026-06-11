import { graphClient } from "@/services/graphql/graphqlClient";
import { useMutation, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import type { EditTopicFormState, UpdateTopicPriorityFormState } from "../types";
import { EDIT_TOPIC, UPDATE_TOPIC_PRIORITY_BY_IDS } from "./gql";
import { topicsQueryKey } from "./topicService";



export const editTopic = async (body: EditTopicFormState) => {
    const { id, priority, title, } = body;
    const response = await graphClient.request(EDIT_TOPIC, {
        id, priority, title,
    });
    return response;
};

export const updateTopicPriority = async (body: UpdateTopicPriorityFormState) => {
    const { ids, priority, } = body;
    const response = await graphClient.request(UPDATE_TOPIC_PRIORITY_BY_IDS, {
        ids, priority
    });
    return response;
};

export const useEditTopicService = (): UseMutationResult<
    unknown,
    unknown,
    EditTopicFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => editTopic(body),
        onSettled: () =>
            Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [topicsQueryKey],
                    refetchType: 'active',
                }),
            ]),
    });
};

export const useUpdateTopicPriorityService = (): UseMutationResult<
    unknown,
    unknown,
    UpdateTopicPriorityFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => updateTopicPriority(body),
        onSettled: () =>
            Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [topicsQueryKey],
                    refetchType: 'active',
                }),
            ]),
    });
};