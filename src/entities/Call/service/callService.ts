import { graphClient } from "@/services/graphql/graphqlClient";
import { ASK_GEN_AI, GET_CALL_BY_ID, GET_LAST_CALL_BY_AGENT, UPDATE_SENTIMENT_CALL, UPDATE_WORKINGID_INTO_CALL } from "./gql";
import type { AskGenAI, Call, UpdateSentiment, UpdateWorkingIdIntoCallState } from "../types";
import { keepPreviousData, useMutation, type UseMutationResult, useQuery, useQueryClient } from "@tanstack/react-query";
import { callHistoriesQueryKey } from "@/entities/CallHistory/service/callHistoryService";

export const callsQueryKey = "calls";
export const callQueryKey = "call";
export const askGenAIQueryKey = "askGenAI";

export const updateWorkingIdIntoCall = async (body: UpdateWorkingIdIntoCallState) => {
    const { callId, email } = body;
    const response = await graphClient.request<Call>(
        UPDATE_WORKINGID_INTO_CALL,
        {
            callId,
            email,
        },
    );
    return response;
};

export const getCallById = async (ids: string) => {
    const response = await graphClient.request<{ call: TCall[] }>(
        GET_CALL_BY_ID,
        {
            ids,
        },
    );
    return response;
};

export const getLastCallByAgent = async (userIds: string[]) => {
    const response = await graphClient.request<{ lastCalls: TCall[] }>(
        GET_LAST_CALL_BY_AGENT,
        {
            ids: userIds
        }
    );
    return response.lastCalls;
};

export const askGenAI = async (question: string, callId?: string) => {
    const response = await graphClient.request<{ askGenAI: AskGenAI }>(
        ASK_GEN_AI,
        {
            question,
            ...(callId && { callId })
        },
    );
    return response.askGenAI;
};

// export const useAskGenAI = (
//     callId: string,
//     message: string,
// ) =>
//     useQuery({
//         queryKey: [askGenAIQueryKey, callId, message],
//         queryFn: () =>
//             askGenAI(callId, message),
//         placeholderData: keepPreviousData,
//     });


export const useGetCallById = (
    id: string,
) =>
    useQuery({
        queryKey: [callQueryKey, id],
        enabled: !!id,
        queryFn: () =>
            getCallById(id),
        refetchOnMount: "always",
    });

export const useGetLastCallByAgent = (userIds: string[], enabled: boolean) =>
  useQuery({
    queryKey: [userIds],
    queryFn: () => getLastCallByAgent(userIds),
    enabled,
    gcTime: 0,
    staleTime: 0,
    refetchOnMount: "always",
  } as const);

export const useUpdateWorkingIdIntoCallService = (): UseMutationResult<
    any,
    any,
    UpdateWorkingIdIntoCallState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => updateWorkingIdIntoCall(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [callsQueryKey],
                refetchType: 'active',
            }),
    });
};

const updateSentimentCallById = async (data: UpdateSentiment) => {
    return await graphClient.request<string>(
        UPDATE_SENTIMENT_CALL, { data }
    )
}
export const useUpdateSentimentCallById = (): UseMutationResult<unknown, unknown, UpdateSentiment> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => updateSentimentCallById(data),
        onSettled: () => queryClient.invalidateQueries({
            queryKey: [callHistoriesQueryKey],
            refetchType: 'active'
        })

    })
}