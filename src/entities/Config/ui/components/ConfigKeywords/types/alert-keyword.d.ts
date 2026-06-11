type AlertKeywordSpeaker = 'agent' | 'customer' | 'both';

type AlertKeyword = {
    id: string;
    text: string;
    speaker: AlertKeywordSpeaker;
    color: string;
    triggerThreshold: number;
    createdAt: number;
    updatedAt: number;
}

type AlertKeywordResponse = {
    alertKeywords: {
        results: AlertKeyword[];
        totalPage: number;
        totalItem: number;
    };
}

type CreateAlertKeywordResponse = {
    createAlertKeyword: AlertKeyword[];
}

type CreateAlertKeyword = {
    text: string[];
    speaker: AlertKeywordSpeaker;
    color?: string;
    triggerThreshold: number;
}

type UpdateAlertKeyword = {
    id: string;
    text: string;
    speaker: AlertKeywordSpeaker;
    color?: string;
    triggerThreshold: number;
}
