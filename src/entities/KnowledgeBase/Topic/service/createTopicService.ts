import { graphClient } from "@/services/graphql/graphqlClient";
import type { CreateTopicFormState, CreateTopicResponse } from "../types";
import { CREATE_NEW_TOPIC } from "./gql";
import { useMutation, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import { topicsQueryKey } from "./topicService";

export const createTopic = async (body: CreateTopicFormState) => {
    const { title, type, locale, tag, priority } = body;
    const response = await graphClient.request<CreateTopicResponse>(
        CREATE_NEW_TOPIC,
        {
            title, type, locale, tag, priority
        },
    );
    return response.createTopic;
};

export const useCreateTopicService = (): UseMutationResult<
    unknown,
    unknown,
    CreateTopicFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => createTopic(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [topicsQueryKey],
                refetchType: 'active',
            }),
    });
};