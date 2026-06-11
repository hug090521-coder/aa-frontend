import dayjs from "dayjs";

import { type UserGroup } from "@/entities/UserGroup/types/user-group";
import { graphClient } from "@/services/graphql/graphqlClient";
import { GET_CALL_HISTORIES_BY_PAGE, GET_CALL_HISTORIES_TOTAL, GET_GROUPS_IN_CALL_HISTORY } from "./gql";
import {
  keepPreviousData,
  useQuery,
} from "@tanstack/react-query";
import { type CallHistory, type CallHistoriesResponse } from "../types";
import { getQueryArray, getQueryDateFrom, getQueryDateTimeTo, getQueryValue } from "@/utils/getQueryParamTable";

export const callHistoriesQueryKey = "callHistories";
export const callHistoriesTotalKey = 'callHistoriesTotal'
export const groupsInCallHistory = "groupsInCallHistory";
const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;

export const fetchCallHistoriesByPage = async (
  page: number,
  limit: number,
  type?: string,
  agent?: string,
  id?: string,
  phone?: string,
  from?: number | null,
  to?: number | null,
  teamId?: string,
  tags?: string[],
  orderBy?: { field: string; direction: "asc" | "desc" } | null
) => {
  const response = await graphClient.request<{ callHistories: CallHistory[] }>(
    GET_CALL_HISTORIES_BY_PAGE,
    { page, limit, type, agent, id, phone, from, to, teamId, tags, orderBy }
  );
  return response.callHistories;
};

export const fetchCallHistoriesTotal = async (
  limit: number,
  type?: string,
  agent?: string,
  id?: string,
  phone?: string,
  from?: number | null,
  to?: number | null,
  teamId?: string,
  tags?: string[]
) => {
  const response = await graphClient.request<CallHistoriesResponse>(
    GET_CALL_HISTORIES_TOTAL,
    { limit, type, agent, id, phone, from, to, teamId, tags }
  )
  return response.callHistoriesTotal;
}

export const useCallHistoriesByPage = (
  page: number,
  limit: number,
  type?: string,
  agent?: string,
  id?: string,
  phone?: string,
  from?: number | null,
  to?: number | null,
  teamId?: string,
  tags?: string[],
  orderBy?: { field: string; direction: "asc" | "desc" } | null
) =>
  useQuery({
    queryKey: [callHistoriesQueryKey, page, limit, type, agent, id, phone, from, to, teamId, tags, orderBy],
    queryFn: () =>
      fetchCallHistoriesByPage(page, limit, type, agent, id, phone, from, to, teamId, tags, orderBy),
    placeholderData: keepPreviousData,
  });

export const useCallHistoryTotal = (
  limit: number,
  type?: string,
  agent?: string,
  id?: string,
  phone?: string,
  from?: number | null,
  to?: number | null,
  teamId?: string,
  tags?: string[]
) => useQuery({
  queryKey: [callHistoriesTotalKey, limit, type, agent, id, phone, from, to, teamId, tags],
  queryFn: () => fetchCallHistoriesTotal(limit, type, agent, id, phone, from, to, teamId, tags),
  placeholderData: keepPreviousData,
})


export const exportCallHistory = async (email: string, language: string) => {
  const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  try {
    const url = new URL(`${VITE_BASE_URL}/api/file/export-call`);
    const queryParams = new URLSearchParams(location.search);
    const agent = getQueryValue(queryParams, "agent");
    const id = getQueryValue(queryParams, "id");
    const phone = getQueryValue(queryParams, "phone");
    const from = getQueryDateFrom(queryParams);
    const to = getQueryDateTimeTo(queryParams);
    const teamId = getQueryValue(queryParams, "teamId");
    const tags = getQueryArray(queryParams, 'tags');
    const type = getQueryValue(queryParams, "type");
    const field = getQueryValue(queryParams, "sortField");
    const direction = getQueryValue(queryParams, "sortDirection");
    if (agent) url.searchParams.append("agent", agent);
    if (id) url.searchParams.append("id", id);
    if (phone) url.searchParams.append("phone", phone);
    if (type) url.searchParams.append("type", type);
    if (from) url.searchParams.append("from", from.toString());
    if (to) url.searchParams.append("to", to.toString());
    if (teamId) url.searchParams.append("teamId", teamId);
    if (tags && tags.length > 0) {
      tags.forEach((tag) => url.searchParams.append("tags", tag));
    }
    if (field && direction) {
      url.searchParams.append('field', field)
      url.searchParams.append('direction', direction)
    }
    url.searchParams.append("email", email);
    url.searchParams.append("language", language);
    url.searchParams.append("timezone", userTimezone);
    // const response = await fetch(url.toString(), {
    //   method: "GET",
    //   headers: {
    //     "Content-Type": "application/json",
    //   },
    // });

    // if (!response.ok) {
    //   throw new Error(`Failed to export call history: ${response.statusText}`);
    // }

    // const blob = await response.blob();
    // const csvUrl = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url.toString();
    link.download = `call_${dayjs().format("DD-MM-YYYY")}.csv`;

    document.body.appendChild(link);
    link.click();

    // cleanup
    document.body.removeChild(link);
    // window.URL.revokeObjectURL(csvUrl);
  } catch (error) {
    console.error("Export call history error:", error);
    throw error;
  }
};


export const useGroupsInCallHistory = () => useQuery({
  queryKey: [groupsInCallHistory],
  queryFn: async () => {
    const response = await graphClient.request<{ groupsInCallHistory: UserGroup[] }>(GET_GROUPS_IN_CALL_HISTORY)
    return response.groupsInCallHistory
  },

  placeholderData: keepPreviousData,
});