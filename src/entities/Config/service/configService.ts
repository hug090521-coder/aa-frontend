
import { graphClient } from "@/services/graphql/graphqlClient";
import { keepPreviousData, useMutation, type UseMutationResult, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AlertsResponse, EditAlertFormState } from "../types";
import { GET_ALERTS, GET_MAX_NOTI_DISPLAY_TIME, UPDATE_ALERT } from "./gql";

export const alertsQueryKey = 'alerts';
export const maxNotiDisplayTimeKey = 'maxNotiDisplayTime';

// get all
export const useConfigsByPageAndLimit = (
    activePage: number,
    limit: number,
) =>
    useQuery({
        queryKey: [alertsQueryKey, activePage, limit],
        queryFn: () =>
            fetchAlertsByPageAndLimit(activePage, limit),
        placeholderData: keepPreviousData,
    });


export const fetchAlertsByPageAndLimit = async (
    activePage: number,
    limit: number,
) => {
    const response = await graphClient.request<AlertsResponse>(
        GET_ALERTS,
        { page: activePage, limit: limit },
    );
    return response.alerts;
};


// Edit
export const editAlert = async (body: EditAlertFormState) => {
    const { id, metadata } = body;
    const response = await graphClient.request(UPDATE_ALERT, {
        id, metadata
    });
    return response;
};

export const useEditConfigService = (): UseMutationResult<
    unknown,
    unknown,
    EditAlertFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => editAlert(body),
        onSettled: () =>
            Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [alertsQueryKey],
                    refetchType: 'active',
                }),
                queryClient.invalidateQueries({
                    queryKey: [maxNotiDisplayTimeKey],
                    refetchType: 'active',
                }),
            ]),
    });
};

export const useMaxNotiDisplayTime = () =>
    useQuery({
        queryKey: [maxNotiDisplayTimeKey],
        queryFn: () =>
            getMaxNotiDisplayTime(),
        placeholderData: keepPreviousData,
        staleTime: 5 * 60 * 1000, // 5 minutes - data stays fresh for 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes - cache persists for 10 minutes
    });


export const getMaxNotiDisplayTime = async () => {
    const response = await graphClient.request<{ maxNotiDisplayTime: number }>(
        GET_MAX_NOTI_DISPLAY_TIME,
    );
    return response.maxNotiDisplayTime;
};