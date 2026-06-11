import { graphClient } from "@/services/graphql/graphqlClient";
import { EDIT_SUMMARY_CM, GET_SUMMARY, REQUEST_CALL_SUMMARY, SAVE_CALL_SUMMARY } from "./gql";
import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import type { SummaryTemplate } from "@/entities/SummaryTemplate/types";
import { callDetailQueryKey } from "@/entities/CallHistoryDetail/service/callHistoryDetailService";

const summaryQueryKey = "summary";

type GetSummaryState = {
    callId: string;
    segments: string;
    type: string;
    message?: string;
}

export type SaveCallSummaryState = {
    callId: string;
    summaryTemplateId: string;
    content: string;
}
export type RequestCallSummaryState = {
    callId: string;
    summaryTemplateId: string;
    transcripts?: string;
}
export type RequestCallSummaryResponse = {
    requestCallSummary: {
        id: string,
        callId: string,
        summaryTemplateId: string,
        metadata: any
        summaryTemplate: SummaryTemplate
    };
}
export type EditSummaryCMState = {
    summaryId: string;
    newSummary: string;
}
export type EditSummaryCMStateResponse = {
    editSummaryCM: {
        id: string,
        callId: string,
        summaryTemplateId: string,
        metadata: any
    };
}

export const getSummary = async (body: GetSummaryState) => {
    const response = await graphClient.request<any>(
        GET_SUMMARY,
        body,
    );
    return response;
};

export const useGetSummaryService = (): UseMutationResult<
    any,
    any,
    GetSummaryState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => getSummary(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [summaryQueryKey],
                refetchType: 'active',
            }),
    });
};


export const editSummaryCM = async (body: EditSummaryCMState) => {
    const response = await graphClient.request<any>(
        EDIT_SUMMARY_CM,
        body,
    );
    return response;
};

export const useEditSummaryCMService = (): UseMutationResult<
    EditSummaryCMStateResponse,
    any,
    EditSummaryCMState
> => {
    return useMutation({
        mutationFn: (body) => editSummaryCM(body),
    });
};

export const requestCallSummary = async (body: RequestCallSummaryState) => {
    const response = await graphClient.request<any>(
        REQUEST_CALL_SUMMARY,
        body,
    );
    return response;
};

export const useRequestCallSummaryService = (): UseMutationResult<
    RequestCallSummaryResponse,
    any,
    RequestCallSummaryState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => requestCallSummary(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [callDetailQueryKey],
                refetchType: 'active',
            }),
    });
};

export const saveCallSummary = async (body: SaveCallSummaryState) => {
    const response = await graphClient.request<any>(
        SAVE_CALL_SUMMARY,
        body,
    );
    return response;
};

export const useSaveCallSummaryService = (): UseMutationResult<
    any,
    any,
    SaveCallSummaryState
> => {
    return useMutation({
        mutationFn: (body) => saveCallSummary(body),
    });
};

