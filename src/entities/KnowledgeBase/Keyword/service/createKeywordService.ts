import { graphClient } from "@/services/graphql/graphqlClient";
import { CREATE_NEW_KEYWORDS } from "./gql";
import { useMutation, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import type { CreateKeywordsResponse, CreateKeywordsState } from "../types";

export const keywordsQueryKey = 'keywords';

export const createKeywords = async (body: CreateKeywordsState) => {
    const { texts, topicId } = body;
    const response = await graphClient.request<CreateKeywordsResponse>(
        CREATE_NEW_KEYWORDS,
        {
            texts, topicId
        },
    );
    return response.createKeywords;
};

export const useCreateKeywordsService = (): UseMutationResult<
    unknown,
    unknown,
    CreateKeywordsState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => createKeywords(body),
        onSettled: () =>
            Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [keywordsQueryKey],
                    refetchType: 'active',
                }),
                // queryClient.invalidateQueries({
                //     queryKey: [topicsQueryKey],
                //     refetchType: 'active',
                // }),
            ])
    });
};