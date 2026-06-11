import type { Keyword } from "../../Keyword/types";
import type { Knowledge } from "../../Knowledge/types";

export type Topic = {
    id: string,
    tag: string,        // Thẻ
    title: string,      // Chủ đề
    createdAt: number,
    updatedAt: number,
    priority: number,
    type: string,
    locale?: string,
    keywords?: Keyword[]
    knowledgeBases?: Knowledge[]
}

export type TopicWithSegment = Topic & {
    segmentId: string,
    segmentCreatedAt: Date,
}

export type TopicsResponse = {
    topics: {
        results: Topic[];
        totalItem: number;
        totalPage: number;
    };
};

export type CreateTopicFormState = {
    title: string;
    locale: string;
    type: string;
    tag: string;
    priority: number;
};

export type CreateTopicResponse = {
    createTopic: Topic;
};

export type EditTopicFormState = {
    id: string,
    title: string;
    // locale: string;
    // type: string;
    // tag: string;
    priority: number;
};

export type UpdateTopicPriorityFormState = {
    ids: string[],
    priority: number;
};

export type EditTopicResponse = {
    updateTopic: Topic;
};

export const TopicPriority = {
    LOW: "1",
    MEDIUM: "2",
    HIGH: "3",
}