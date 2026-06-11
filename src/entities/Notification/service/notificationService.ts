import { graphClient } from "@/services/graphql/graphqlClient";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { NotificationsPageResponse } from "../types";
import { GET_NOTIFICATIONS_MANUAL } from "./gql";

export const notificationManualsQueryKey = 'notifications';


export const useNotificationsTable = (
    page: number,
    limit: number,
    from?: number | null,
    to?: number | null,
    title?: string,
    orderBy?: { field: string; direction: "asc" | "desc" } | null
) =>
    useQuery({
        queryKey: [notificationManualsQueryKey, page, limit, from, to, title, orderBy],
        queryFn: () =>
            fetchNotificationsTable(page, limit, from, to, title, orderBy),
        placeholderData: keepPreviousData,
    });

export const fetchNotificationsTable = async (
    page: number,
    limit: number,
    createdAtFrom?: number | null,
    createdAtTo?: number | null,
    title?: string,
    orderBy?: { field: string; direction: "asc" | "desc" } | null
) => {
    const response = await graphClient.request<NotificationsPageResponse>(
        GET_NOTIFICATIONS_MANUAL,
        { page, limit, createdAtFrom, createdAtTo, title, orderBy },
    );
    return response.notificationManuals;
};