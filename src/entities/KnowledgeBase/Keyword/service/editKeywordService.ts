import { graphClient } from "@/services/graphql/graphqlClient";
import { UPDATE_KEYWORDS } from "./gql";
import { useMutation, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import type { EditKeywordsResponse, EditKeywordsState } from "../types";
import { keywordsQueryKey } from "./createKeywordService";


export const editKeywords = async (body: EditKeywordsState) => {
    const { texts, topicId } = body;
    const response = await graphClient.request<EditKeywordsResponse>(
        UPDATE_KEYWORDS,
        {
            texts, topicId
        },
    );
    return response.updateKeywords;
};

export const useEditKeywordsService = (): UseMutationResult<
    unknown,
    unknown,
    EditKeywordsState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => editKeywords(body),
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