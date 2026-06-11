import type { User } from "@/@types/users"
import { type AIChecklistOnCall } from "@/components/cm-working/ai-checklist/types"
import { type AIGuidanceTagOnSegmentType } from "@/components/cm-working/transcriptions/types"
import { type Topic } from "@/entities/KnowledgeBase/Topic/types"
import type { SummaryTemplate } from "@/entities/SummaryTemplate/types"

export type Call = {
    id: string
    createdAt: Date
    updatedAt: Date
    start: Date
    end?: Date
    duration?: number,
    phone?: string
    status?: string
    type?: string
    callType?: string
    endSession?: boolean
    gender?: string
    audioUrl?: string
    agentAudioUrl?: string
    customerAudioUrl?: string
    metadata?: any
    agentId?: string
    workingId?: string
    agent?: User
    sentiments?: SentimentCall
    timeSpeech?: TimeSpeech
    summary?: Summary
    summaries?: Summary[]
    segments?: Segment[]
    warningLabel?: WarningLabel[]
    summaryTemplates?: SummaryTemplate[]
    aiChecklistOnCall?: AIChecklistOnCall[]
    aiChecklistOnCallDetail?: AIChecklistOnCall[]
    summaryHistory?: SummaryHistory[]
    askGenAIs?: AskGenAI[]
    askGenAIsDetail?: AskGenAI[]
    aiGuidanceTagOnCall?: AIGuidanceTagOnSegmentType[]
    holdStatus?: string
    holdDuration?: number
    holdTimes?: HoldTime[],
    summaryReports: TSummaryReport[]
    customerEmotion?: CustomerEmotion;
    emotion?: EmotionCall;
    extension?: string;
    mainSummary?: string;
    segmentsOfCall?: SegmentOfCall[];
    mainCallId?: string;
}

export type Segment = {
    id: string;
    channel: string;
    createdAt: Date;
    index: number;
    start: number;
    end: number;
    transcript: string;
    transcriptNorm: string;
    sentimentLabel: SentimentLabel;
    sentimentScore: number;
    emotionLabel: SentimentLabel;
    emotionScore: number;
    metadata: any
    agent?: User
    topics: Topic[]
    segmentsOnTopics: SegmentOnTopic[]
    aiGuidanceTagOnSegment: AIGuidanceTagOnSegmentType[]
}

export type SegmentOfCall = {
    id: string;
    SegmentsOnTopics: SegmentOnTopic[]
}

export type SegmentOnTopic = {
    segmentId: string
    topicId: string
    createdAt: Date;
    segmentCreatedAt?: Date;
    textSearch?: string
    tag?: string
    documentFAQ?: DocumentFAQ[]
}

export type DocumentFAQ = {
    type: string,  // 'faq' | 'doc'
    answer?: string,
    title: string,
    topicId: string,
    kbId: string,
    tag?: string,
    content: string,
    pageContent: string,
    score: number,
    read: boolean,  // Đánh dấu là đã đọc (click)
}

export type UpdateWorkingIdIntoCallState = {
    callId: string
    email: string
}

export type Summary = {
    id: string
    createdAt: Date
    updatedAt: Date
    callId: string
    summaryTemplateId: string
    summary: string
    metadata?: any
    summaryTemplate?: SummaryTemplate
}

export type SummaryHistory = {
    id: string
    createdAt: Date
    action: string
    callId: string
    summaryTemplateId: string
    summaryTemplate: SummaryTemplate
    actorId: string
    actor: User
    oldSummary?: string
    newSummary?: string
}

export type SentimentCall = {
    agent: Sentiment[] | [];
    customer: Sentiment[] | [];
}

export type Sentiment = {
    label: SentimentLabel;
    total: number;
}

export type TimeSpeech = {
    agent: TimeFrame[],
    customer: TimeFrame[],
    silenceTimes: TimeFrame[],
}

export type TimeFrame = {
    start: number;
    end: number;
}

export type HoldTime = {
    start: number;
    end?: number | null;
}

export type SentimentLabel = "positive" | "negative" | "neutral";
// export type EmotionLabel = "negative" | "neutral";   // emotion thực sự từ AI trả về chỉ có negative và neutral

export type WarningLabel = {
    id: string
    createdAt: number
    updatedAt: number
    name: string
    description?: string
    type?: string
    segmentStart?: number
    code: string
    metadata?: any
}

export type AskGenAI = {
    id: string;
    createdAt: number;
    question: string
    answer: string
    callId?: string
    askedById: string
    metadata?: any
}

export type EmotionCall = {
    emotionLabel: string;
    emotionTrend: string;
}

export const EmotionLabel = {
    POSITIVE: "positive",
    NEUTRAL: "neutral",
    NEGATIVE: "negative",
}

export const EmotionTrend = {
    UP: "up",
    DOWN: "down",
    SIDEWAY: "sideway",
}

export type UpdateSentiment = {
    id: string;
    sentiments: SentimentCall
}