import { graphClient } from "@/services/graphql/graphqlClient";

import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { DELETE_AI_CHECKLIST, } from "./gql";
import { aiChecklistsQueryKey } from "./aiChecklistService";

export const deleteAIChecklistById = async (id: string) => {
    const response = await graphClient.request(DELETE_AI_CHECKLIST, {
        id,
    });
    return response;
};

export const useDeleteAIChecklistService = (): UseMutationResult<
    unknown,
    unknown,
    string
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => deleteAIChecklistById(id),
        onSettled: () => {
            queryClient.invalidateQueries({
                queryKey: [aiChecklistsQueryKey],
                refetchType: 'active',
            });
        },
    });
};