import type { Segment } from "@/entities/Call/types"

export const SENTIMENT_LABEL = {
    POSITIVE: "positive",
    NEUTRAL: "neutral",
    NEGATIVE: "negative",
}

export const SENTIMENT_COLOR = {
    [SENTIMENT_LABEL.POSITIVE]: "text-green-600",
    [SENTIMENT_LABEL.NEUTRAL]: "text-yellow-600",
    [SENTIMENT_LABEL.NEGATIVE]: "text-red-600",
}

export type AIGuidanceTagOnSegmentType = {
    createdAt: number,
    type: string,
    name: string,
    description: string,
    segmentId: string,
    segment: Pick<Segment, 'channel' | 'start' | 'end'>,
}

export const NODE_TYPE = {
    MAIN: 'main',
    OTHER: 'other',
}