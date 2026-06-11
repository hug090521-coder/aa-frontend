import { graphClient } from "@/services/graphql/graphqlClient";
import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { REORDER_AI_CHECKLISTS, } from "./gql";
import type { ReorderAIChecklistFormState } from "../types";

export const reorderAIChecklist = async (body: ReorderAIChecklistFormState) => {
    const response = await graphClient.request(REORDER_AI_CHECKLISTS, body);
    return response;
};

export const useReorderAIChecklistService = (): UseMutationResult<
    unknown,
    unknown,
    ReorderAIChecklistFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => reorderAIChecklist(body),
        // onSettled: () => {
        //     queryClient.invalidateQueries({
        //         queryKey: [aiChecklistsQueryKey],
        //         refetchType: 'active',
        //     });
        // },
    });
};