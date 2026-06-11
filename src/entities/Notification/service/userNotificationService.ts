import { graphClient } from "@/services/graphql/graphqlClient";

import { useMutation, type UseMutationResult, useQuery, useQueryClient, } from "@tanstack/react-query";
import { GET_COUNT_NOTIFICATION, GET_ALL_NOTIFICATIONS, MAKE_NOTIFICATION_READ, MAKE_NOTIFICATION_ALL_READ, } from "./gql";
import type { NotificationBellsResponse } from "../types";

export const countNotificationNewQueryKey = 'countNotificationNew';
export const getAllNotificationsQueryKey = 'getAllNotifications';


export const countNotificationNew = async () => {
    const response = await graphClient.request<{ countNotification: { totalManualNew: number, totalAutoNew: number, totalManual: number, totalAuto: number } }>(
        GET_COUNT_NOTIFICATION
    );
    return response.countNotification;
};

export const useCountNotificationNewService = () => {
    return useQuery({
        queryKey: [countNotificationNewQueryKey],
        queryFn: () => countNotificationNew(),
        // placeholderData: keepPreviousData,
    });
};


export const getAllNotifications = async (
    page: number,
    limit: number,
) => {
    const response = await graphClient.request<NotificationBellsResponse>(
        GET_ALL_NOTIFICATIONS,
        { page, limit },
    );
    return response.notifications;
};
export const useGetAllNotificationsService = (
    page: number,
    limit: number,
) => {
    return useQuery({
        queryKey: [getAllNotificationsQueryKey, page, limit],
        queryFn: () => getAllNotifications(page, limit),
    });
};

export const makeNotificationAllRead = async (type: string) => {
    const response = await graphClient.request(
        MAKE_NOTIFICATION_ALL_READ,
        { type }
    );
    return response;
};

export const makeNotificationRead = async (notificationId: string) => {
    const response = await graphClient.request(
        MAKE_NOTIFICATION_READ,
        { notificationId }
    );
    return response;
};

export const useMakeNotificationReadService = (): UseMutationResult<
    unknown,
    unknown,
    string
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (notificationId) => makeNotificationRead(notificationId),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [countNotificationNewQueryKey],
                refetchType: 'active',
            }),
    });
};

export const useMakeNotificationAllReadService = (): UseMutationResult<
    unknown,
    unknown,
    string
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (type) => makeNotificationAllRead(type),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [countNotificationNewQueryKey],
                refetchType: 'active',
            }),
    });
};
