import { graphClient } from "@/services/graphql/graphqlClient";
import {
    useMutation,
    type UseMutationResult,
    useQueryClient,
} from "@tanstack/react-query";
import { END_SESSION_CALL } from "./gql";
import { callQueryKey } from "@/entities/CallHistoryDetail/service/callHistoryDetailService";


export const updateEndSessionCall = async (callId: string) => {
    const response = await graphClient.request<any>(
        END_SESSION_CALL,
        { callId },
    );
    return response;
};

export const useUpdateEndSessionCallService = (): UseMutationResult<
    unknown,
    any,
    string
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (callId) => updateEndSessionCall(callId),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [callQueryKey],
                refetchType: 'active',
            }),
    });
};