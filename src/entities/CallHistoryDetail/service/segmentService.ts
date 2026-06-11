import { graphClient } from "@/services/graphql/graphqlClient";

import { GET_SEGMENT_BY_ID, MARK_DOCUMENT_FAQ_READ } from "./gql";

import type { SegmentResponse, MarkDocumentFAQReadState } from "../types/segment.type";


export const markDocumentFAQRead = async (body: MarkDocumentFAQReadState) => {
    const response = await graphClient.request<any>(
        MARK_DOCUMENT_FAQ_READ,
        body,
    );
    return response;
};

export const fetchSegmentById = async (
    id: string,
) => {
    const response = await graphClient.request<SegmentResponse>(
        GET_SEGMENT_BY_ID,
        { id }
    )
    return response.segment;
}