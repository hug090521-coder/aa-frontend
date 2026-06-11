
import type { User } from "@/@types/users";
import { type AIGuidanceTagOnSegmentType } from "@/components/cm-working/transcriptions/types";
import type { SegmentOnTopic, Sentiment } from "@/entities/Call/types";
import type { UserGroup } from "@/entities/UserGroup/types/user-group";

// export type CallHistory = {
//     id: string,
//     startTime: number,
//     endTime: number,
//     duration: number,
//     agentName: string,
//     type: string,           // inbound, outbound
//     phone: string,
//     sentiment: {
//         sad: number,
//         normal: number
//     },
//     summary: string,
// }

export type AiGuidanceTagOnCall = {
    aiGuidanceTagOnCall: AIGuidanceTagOnSegmentType[]
}

export type SegmentsOnTopic = {
    segmentsOnTopic: SegmentOnTopic[]
}

export type CallHistory = {
    id: string,
    start: Date,
    phone: string,
    mainSummary: string,
    duration: number,
    type?: string,
    agentId: string,
    extension: string,
    holdDuration: number,
    sentiments: Sentiment[],
    // group: UserGroup | null,
    groups: UserGroup[] | null,
    agent: Pick<User, 'firstName' | 'lastName' | 'email'>
    // aiChecklistOnCall: {
    //     completed: number,
    //     uncompleted: number
    // },
    // aiGuidanceTagOnCall: {
    //     violation: number,
    //     notice: number,
    //     goodSignal: number
    // }
    tags: string[],
    // topicIds: string[]
    info: Record<string, any>,
}

export type CallHistoriesResponse = {
    callHistoriesTotal: {
        totalPage: number;
        totalCallOutbound: number;
        totalCallInbound: number;
        totalCall: number;
    };
};

export const CALL_TYPE = {
    INBOUND: 'inbound',
    CALLIN: 'Callin',
    OUTBOUND: 'outbound',
    CALLOUT: 'Callout',
} as const

export const CALL_TYPE_LABEL = {
    [CALL_TYPE.CALLIN]: 'callHistory.callHistoryTable.inbound',
    [CALL_TYPE.INBOUND]: 'callHistory.callHistoryTable.inbound',
    [CALL_TYPE.OUTBOUND]: 'callHistory.callHistoryTable.outbound',
    [CALL_TYPE.CALLOUT]: 'callHistory.callHistoryTable.outbound'
}

export const CALL_STATUS = {
    IN_CALL: "in-call",
    END_CALL: "end-call"
} as const

export const CALL_TRANSFER_TYPE = {
    MAIN: 'main',
    TRANSFER: 'transfer',
    CONFERENCE: 'conference',
}