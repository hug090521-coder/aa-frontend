import { graphClient } from "@/services/graphql/graphqlClient";
import type { AIChecklist, AIChecklistsResponse } from "../types";
import { GET_AI_CHECKLISTS_ACTIVE, GET_AI_CHECKLISTS_BY_PAGE } from "./gql";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const aiChecklistsQueryKey = 'aiChecklists';
export const aiChecklistsActiveQueryKey = 'aiChecklistsActive';


export const fetchAIChecklistsByPage = async (
    page: number,
    limit: number,
    createdAtFrom?: number | null,
    createdAtTo?: number | null,
    name?: string | null,
    direction?: string | null,
) => {
    const response = await graphClient.request<AIChecklistsResponse>(
        GET_AI_CHECKLISTS_BY_PAGE,
        { page, limit, createdAtFrom, createdAtTo, name, direction }
    )
    return response.aiChecklists;
}

export const useAIChecklistsByPage = (
    page: number,
    limit: number,
    from?: number | null,
    to?: number | null,
    name?: string | null,
    direction?: string | null,
) => useQuery({
    queryKey: [aiChecklistsQueryKey, page, limit, from, to, name, direction],
    queryFn: () => fetchAIChecklistsByPage(page, limit, from, to, name, direction),
    placeholderData: keepPreviousData,
})


export const fetchAIChecklistsActive = async (direction: string) => {
    const response = await graphClient.request<{ aiChecklistsActive: AIChecklist[] }>(
        GET_AI_CHECKLISTS_ACTIVE,
        { direction }
    )
    return response.aiChecklistsActive;
}

export const useAIChecklistsActive = (
    direction: string
) => useQuery({
    queryKey: [aiChecklistsActiveQueryKey, direction],
    queryFn: () => fetchAIChecklistsActive(direction),
    placeholderData: keepPreviousData,
})