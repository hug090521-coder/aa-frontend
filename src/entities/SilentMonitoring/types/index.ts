import { type HoldTime } from "@/entities/Call/types";

export type TranscriptionType = {
    channel: string;
    message: string;
    segmentId?: string;
    segmentCreatedAt?: number;
    sentimentLabel?: string;
    sentimentScore?: number;
    emotionLabel?: string;
}


export const SOCKET_EVENT_TYPE = {
    EVENT: "event",
    SUPERVISOR: "supervisor",
    SEARCH: "search",
    WARNING: "warning",
    RAISE_HAND: "raise-hand",
    AI_CHECKLIST: "ai-checklist",
    AI_GUIDANCE: "ai-guidance",
    HOLD: "hold",
    EMOTION: "emotion-alert",
    MARK_DOCUMENT_READ: "mark-document-read",
    ASK_GEN_AI: "ask-gen-ai",

    TRIGGER_POPUP: "trigger-popup",
    LIVE_CHAT: 'live-chat',
    EMOTION_NEGATIVE_CUSTOMER: 'emotion-negative-customer',
    EMOTION_LABEL_UPDATE: "emotion-label-update",
    MAX_DURATION_CALL: 'max-duration-call',
    MAX_IDLE_TIME: 'max-idle-time',
    MAX_HOLD_DURATION: 'max-hold-duration',
    MAX_HOLD_DURATION_CALL: 'max-hold-duration-call',
    MAX_HOLD_COUNT_CALL: 'max-hold-count-call',
    KEYWORD_HIGHLIGHT: 'keyword-highlight',
}

export type AlertListGroupByTime = {
    time: string,       // format('HH:mm'),
    warningLabel: TAlertList[]
}

export type HoldState = {
    holdStatus: string,
    holdingDuration: number,   // Thời gian đang hold
    holdDuration: number,   // Thời gian đã hold
    holdTotal: number,
    holdTimes?: HoldTime[],
}

export const ACTIVE_TAB = {
    SUMMARY: "summary",
    INFO: "info",
    CONVERSATION: "conversation",
    GEN_AI: "gen-ai",
}