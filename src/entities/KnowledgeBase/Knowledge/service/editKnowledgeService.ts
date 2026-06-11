import { graphClient } from "@/services/graphql/graphqlClient";
import { useMutation, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import type { EditKnowledgeState, } from "../types";
import { EDIT_KNOWLEDGE, } from "./gql";
import { knowledgeQueryKey } from "./createKnowledgeService";
import { topicsQueryKey } from "../../Topic/service/topicService";



export const editKnowledge = async (body: EditKnowledgeState) => {
    const { id, content } = body;
    const response = await graphClient.request(EDIT_KNOWLEDGE, {
        id, content
    });
    return response;
};

export const useEditKnowledgeService = (): UseMutationResult<
    unknown,
    unknown,
    EditKnowledgeState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => editKnowledge(body),
        onSettled: () =>
            Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [knowledgeQueryKey],
                    refetchType: 'active',
                }),
                queryClient.invalidateQueries({
                    queryKey: [topicsQueryKey],
                    refetchType: 'active',
                }),
            ]),
    });
};