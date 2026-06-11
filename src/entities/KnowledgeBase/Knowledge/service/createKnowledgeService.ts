import { graphClient } from "@/services/graphql/graphqlClient";
import { CREATE_NEW_KNOWLEDGE } from "./gql";
import { useMutation, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import type { CreateKnowledgeResponse, CreateKnowledgeState } from "../types";
import { topicsQueryKey } from "../../Topic/service/topicService";

export const knowledgeQueryKey = 'knowledge';

export const createKnowledge = async (body: CreateKnowledgeState) => {
    const { name, content, topicId } = body;
    const response = await graphClient.request<CreateKnowledgeResponse>(
        CREATE_NEW_KNOWLEDGE,
        {
            name, content, topicId
        },
    );
    return response.createKnowledgeBase;
};

export const useCreateKnowledgeService = (): UseMutationResult<
    unknown,
    unknown,
    CreateKnowledgeState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => createKnowledge(body),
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