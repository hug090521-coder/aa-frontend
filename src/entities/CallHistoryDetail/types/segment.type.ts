import type {  Segment, SegmentOnTopic } from "@/entities/Call/types";

export type MarkDocumentFAQReadState = {
    segmentId: string,
    topicId: string,
    topicIdInDocument: string,
}

export type SegmentResponse = {
    segment: Segment;
};

export type SegmentOnTopicResponse = {
    segmentsOnTopicsByCallId: SegmentOnTopic[];
};