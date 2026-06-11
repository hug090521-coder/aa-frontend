import { graphClient } from "@/services/graphql/graphqlClient"
import {
    GET_CALL_BY_ID,
    GET_CALL_DETAIL_BY_ID,
    GET_SEGMENT_ON_TOPICS_BY_CALL_ID,
} from "./gql"
import { keepPreviousData, useQuery, } from "@tanstack/react-query"
import { type CallResponse } from "../types/call.type";
import { type SegmentOnTopicResponse } from "../types/segment.type";

export const callQueryKey = 'call';
export const callDetailQueryKey = 'callDetail';


export const fetchCallDetailById = async (
    id: string,
) => {
    if (!id) return;
    const response = await graphClient.request<CallResponse>(
        GET_CALL_BY_ID,
        { id }
    )
    const call = response.call;
    if (!call) return;

    // Lấy đúng start/end của segment cho aiGuidance
    const segments = call.segments || [];
    call.aiGuidanceTagOnCall?.forEach(aiGuidanceTag => {
        const segment = segments.find(seg => seg.id === aiGuidanceTag.segmentId);
        if (segment) {
            aiGuidanceTag.segment = {
                channel: segment.channel,
                start: segment.start,
                end: segment.end,
            }
        }
    });

    return response.call;
}

export const useCallDetailById = (
    id: string
) => useQuery({
    queryKey: [callQueryKey, id],
    queryFn: () => fetchCallDetailById(id),
    placeholderData: keepPreviousData,
})


export const fetchCallHistoryDetailById = async (
    id: string,
) => {
    if (!id) return;
    const response = await graphClient.request<CallResponse>(
        GET_CALL_DETAIL_BY_ID,
        { id }
    )
    const call = response.call;
    if (!call) return;

    // Lấy đúng start/end của segment cho aiGuidance
    const segments = call.segments || [];
    const segmentMap = new Map(segments.map(seg => [seg.id, seg]));
    call.aiGuidanceTagOnCall?.forEach(aiGuidanceTag => {
        const segment = segmentMap.get(aiGuidanceTag.segmentId);
        if (segment) {
            aiGuidanceTag.segment = {
                channel: segment.channel,
                start: segment.start,
                end: segment.end,
            }
        }
    });

    // Gán lại aiGuidanceTag vào từng segment
    const aiGuidanceTagsBySegment = new Map<string, typeof call.aiGuidanceTagOnCall>();
    call.aiGuidanceTagOnCall?.forEach(tag => {
        if (!aiGuidanceTagsBySegment.has(tag.segmentId)) {
            aiGuidanceTagsBySegment.set(tag.segmentId, []);
        }
        aiGuidanceTagsBySegment.get(tag.segmentId)?.push(tag);
    });
    call.segments?.forEach(segment => {
        segment.aiGuidanceTagOnSegment = aiGuidanceTagsBySegment.get(segment.id) || [];
    });

    return response.call;
}

export const useCallHistoryDetailById = (
    id: string
) => useQuery({
    queryKey: [callDetailQueryKey, id],
    queryFn: () => fetchCallHistoryDetailById(id),
    placeholderData: keepPreviousData,
})


export const fetchSegmentOnTopicsByCallId = async (
    callId: string,
) => {
    const response = await graphClient.request<SegmentOnTopicResponse>(
        GET_SEGMENT_ON_TOPICS_BY_CALL_ID,
        { callId }
    )
    return response.segmentsOnTopicsByCallId;
}

export const useSegmentOnTopicsByCallId = (
    callId: string
) => useQuery({
    queryKey: [callId],
    queryFn: () => fetchSegmentOnTopicsByCallId(callId),
    placeholderData: keepPreviousData,
})