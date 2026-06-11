import { graphClient } from "@/services/graphql/graphqlClient";
import { keepPreviousData, useMutation, type UseMutationResult, useQuery } from "@tanstack/react-query";
import type { TopicsResponse } from "../types";
import { GET_PUBLIC_DOCUMENT, GET_TOPICS_BY_PAGE } from "./gql";
import AxiosBase from "@/services/axios/AxiosBase";

const VITE_BASE_URL = import.meta.env.VITE_BASE_URL

export const topicsQueryKey = 'topics';

export const useTopicsByPageAndLimit = (
    title: string,
    activePage: number,
    limit: number,
    from: number | null,
    to: number | null,
    tags: string[] | null,
    priorities: number[] | null,
    // orderBy: {
    //     tag?: string, createdAt?: string, title?: string, priority?: string
    // }
    orderBy?: { field: string; direction: "asc" | "desc" } | null
) => useQuery({
    queryKey: [topicsQueryKey, title, activePage, limit, from, to, tags, priorities, orderBy],
    queryFn: () =>
        fetchTopicsByPageAndLimit(title, activePage, limit, from, to, tags, priorities, orderBy),
    placeholderData: keepPreviousData,
});

export const fetchTopicsByPageAndLimit = async (
    title: string,
    activePage: number,
    limit: number,
    from?: number | null,
    to?: number | null,
    tags?: string[] | null,
    priorities?: number[] | null,
    // orderBy?: {
    //     tag?: string, createdAt?: string, title?: string, priority?: string
    // }
    orderBy?: { field: string; direction: "asc" | "desc" } | null
) => {
    const response = await graphClient.request<TopicsResponse>(
        GET_TOPICS_BY_PAGE,
        { title, page: activePage, limit, createdAtFrom: from, createdAtTo: to, tags, priorities, orderBy },
    );
    return response.topics;
};

export const fetchExtractKeywordsFromContent = async (
    title?: string,
    content?: string
) => {
    const contentMerge = `Title: (${title}), Content: (${content})`;
    const { data } = await AxiosBase.post('/extract-keywords', { content: contentMerge });
    return data.keywords;
}

export const fetchTopicsByKeyword = async (keyword: string) => {
    const response = await fetch(`${VITE_BASE_URL}/api/search`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: keyword }),
    });

    if (!response.ok) {
        throw new Error('Network response was not ok');
    }

    return response.json();
}

export const getPublicDocumentLink = async (topicId: string) => {
    const response = await graphClient.request<{ publicDocument: string }>(
        GET_PUBLIC_DOCUMENT,
        { topicId }
    );
    return response.publicDocument;
};

export const usePublicDocumentLinkService = (): UseMutationResult<
    string,
    any,
    string
> => {
    return useMutation({
        mutationFn: (body) => getPublicDocumentLink(body),
    });
};