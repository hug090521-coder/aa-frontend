import { graphClient } from "@/services/graphql/graphqlClient";
import type { EditAIChecklistFormState } from "../types";
import { EDIT_AI_CHECKLIST } from "./gql";
import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { aiChecklistsQueryKey } from "./aiChecklistService";

export const editAIChecklist = async (body: EditAIChecklistFormState) => {
    const { id, name, type, method, direction, keywords } = body;
    const response = await graphClient.request<string>(
        EDIT_AI_CHECKLIST,
        {
            id, name, type, method, keywords, direction
        },
    );
    return response;
};

export const useEditAIChecklistService = (): UseMutationResult<
    unknown,
    unknown,
    EditAIChecklistFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => editAIChecklist(body),
        onSettled: () => ([
            queryClient.invalidateQueries({
                queryKey: [aiChecklistsQueryKey],
                refetchType: 'active',
            }),
        ])
    });
};