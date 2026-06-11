type AiGuidance = {
    id: string,
    name: string,
    active?: boolean,
    groupName: string,
    groupId: string
    createdAt: Date,
    updatedAt: Date,
    guidanceTags: GuidanceTag[]
}

type AiGuidanceTable = {
    id: string,
    name: string,
    groupId: string,
    tagQuantity: number,
    groupName: string,
    createdAt: Date,
    updatedAt: Date,
    actions?: string,
    active: boolean,
    tags: GuidanceTag[]
}

type GuidanceTag = {
    id: string,
    name: string,
    type?: 'violation' | 'notice' | 'good-signal', // violation/notice/good-signal
    signal?: 'keyword' | 'emotion',
    emotion: 'positive' | 'negative' | null,
    condition: 'and' | 'or' | null,
    sentimentScore: number | null,
    emotionScore: number | null,

    role: 'customer' | 'agent' // customer / agent

    keywords: string[]
    description: string // nội dung thẻ
}

type AiGuidanceForm = {
    type: "violation" | "notice" | "good-signal";
    name: string;
    signal: "keyword" | "emotion";
    emotion: "positive" | "negative" | null;
    keywords: string[];
    role: "customer" | "agent";
    description: string;
    condition: "and" | "or" | null;
    sentimentScore: number | null;
    emotionScore: number | null;
    id?: string | undefined;
}

type AiGuidanceResponse = {
    getAIGuidancesByPage: {
        results: AiGuidance[],
        totalItem: number;
        totalPage: number,
    }
}

type UpdateAiGuidanceActiveState = {
    id: string;
    active: boolean;
    groupId: string;
}

type UpdateAiGuidanceActiveResponse = {
    updateAiGuidanceActive: AiGuidance;
};