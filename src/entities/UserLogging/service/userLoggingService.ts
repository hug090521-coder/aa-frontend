import { graphClient } from "@/services/graphql/graphqlClient";
import type { LogResponse } from "../types";
import { GET_LOGS_BY_PAGE } from "./gql";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { errorHandler } from "@/helpers/errorHandler";
import axios from 'axios'
import { getQueryDateFrom, getQueryDateTo, getQueryValue } from "@/utils/getQueryParamTable";
import dayjs from "dayjs";

const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;
const apiPrefix = `${import.meta.env.VITE_BASE_URL}/api`;

export const fetchAuthorizationLogsByPageAndLimit = async (
    page: number,
    limit: number,
    from?: number | null,
    to?: number | null,
    types?: string[] | null,
    roles?: string[] | null,
    description?: string | null,
    orderBy?: { field: string; direction: "asc" | "desc" } | null,
) => {
    const response = await graphClient.request<LogResponse>(
        GET_LOGS_BY_PAGE,
        { page, limit, from, to, types, roles, description, orderBy },
    );
    return response.logs;
};

export const useUserLoggingFilter = (
    page: number,
    limit: number,
    from?: number | null,
    to?: number | null,
    types?: string[] | null,
    roles?: string[] | null,
    description?: string | null,
    orderBy?: { field: string; direction: "asc" | "desc" } | null,
) => useQuery({
    queryKey: [page, limit, from, to, types, roles, description, orderBy],
    queryFn: () =>
        fetchAuthorizationLogsByPageAndLimit(
            page,
            limit,
            from,
            to,
            types,
            roles,
            description,
            orderBy
        ),
    placeholderData: keepPreviousData,
});

export const loginLogEvent = async (
    email: string,
    loginType: string,
) => {
    try {
        const response = await axios.post(`${apiPrefix}/logs/login`,
            { email, loginType }
        );
        return response.data;
    } catch (error) {
        errorHandler(error);
    }
};

export const logoutLogEvent = async (email: string) => {
    try {
        const response = await axios.post(`${apiPrefix}/logs/logout`, { email });
        return response.data;
    } catch (error) {
        errorHandler(error);
    }
};

export const exportUserLogging = async (email: string, language: string) => {
    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    try {
        const url = new URL(`${VITE_BASE_URL}/api/file/export-user-logging`);
        const queryParams = new URLSearchParams(location.search);
        const description = getQueryValue(queryParams, "description");
        const type = getQueryValue(queryParams, "type");
        const role = getQueryValue(queryParams, "role");
        const from = getQueryDateFrom(queryParams);
        const to = getQueryDateTo(queryParams);
        const field = getQueryValue(queryParams, "sortField");
        const direction = getQueryValue(queryParams, "sortDirection");

        if (description) url.searchParams.append("description", description);
        if (from) url.searchParams.append("from", from.toString());
        if (to) url.searchParams.append("to", to.toString());
        if (type) {
            type.split(",").forEach(type => url.searchParams.append("types", type))
        }
        if (role) {
            role.split(",").forEach(role => url.searchParams.append("roles", role))
        }
        if (field && direction) {
            url.searchParams.append('field', field)
            url.searchParams.append('direction', direction)
        }
        url.searchParams.append("language", language);
        url.searchParams.append("timezone", userTimezone);

        const link = document.createElement("a");
        link.href = url.toString();
        link.download = `user-logging_${dayjs().format("DD-MM-YYYY")}.csv`;

        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
    } catch (error) {
        console.error("Export call history error:", error);
        throw error;
    }
}