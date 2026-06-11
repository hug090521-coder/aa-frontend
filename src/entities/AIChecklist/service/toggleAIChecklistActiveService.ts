import { graphClient } from "@/services/graphql/graphqlClient";

import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { TOGGLE_AI_CHECKLIST_ACTIVE, } from "./gql";
import { aiChecklistsQueryKey } from "./aiChecklistService";


type ToggleState = {
    id: string,
    active: boolean
    direction: string,
}

export const toggleAIChecklistActive = async (body: ToggleState) => {
    const response = await graphClient.request(TOGGLE_AI_CHECKLIST_ACTIVE, {
        ...body
    });
    return response;
};

export const useToggleAIChecklistActiveService = (): UseMutationResult<
    unknown,
    unknown,
    ToggleState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body: ToggleState) => toggleAIChecklistActive(body),
        onSettled: () => {
            queryClient.invalidateQueries({
                queryKey: [aiChecklistsQueryKey],
                refetchType: 'active',
            });
        },
    });
};