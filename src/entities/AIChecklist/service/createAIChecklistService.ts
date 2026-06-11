import { graphClient } from "@/services/graphql/graphqlClient";
import type { CreateAIChecklistFormState } from "../types";
import { CREATE_AI_CHECKLIST } from "./gql";
import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { aiChecklistsQueryKey } from "./aiChecklistService";

export const createAIChecklist = async (body: CreateAIChecklistFormState) => {
    const { name, type, method, keywords, direction } = body;
    const response = await graphClient.request<string>(
        CREATE_AI_CHECKLIST,
        {
            name, type, method, keywords, direction
        },
    );
    return response;
};

export const useCreateAIChecklistService = (): UseMutationResult<
    unknown,
    unknown,
    CreateAIChecklistFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => createAIChecklist(body),
        onSettled: () => ([
            queryClient.invalidateQueries({
                queryKey: [aiChecklistsQueryKey],
                refetchType: 'active',
            }),
        ])
    });
};