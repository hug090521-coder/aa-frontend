import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { graphClient } from "@/services/graphql/graphqlClient";

import { EDIT_CALL_SUMMARY } from "./gql";

import { type EditCallSummaryState } from "../types/summary.type";
import { callDetailQueryKey } from "./callHistoryDetailService";


export const editCallSummary = async (body: EditCallSummaryState) => {
    const response = await graphClient.request<any>(
        EDIT_CALL_SUMMARY,
        body,
    );
    return response;
};

export const useEditCallSummaryService = (): UseMutationResult<
    any,
    any,
    EditCallSummaryState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => editCallSummary(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [callDetailQueryKey],
                refetchType: 'active',
            }),
    });
};