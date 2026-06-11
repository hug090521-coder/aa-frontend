
export type Keyword = {
    id: string,
    text: string,
}

export type CreateKeywordsState = {
    texts: string[];
    topicId: string;
};

export type CreateKeywordsResponse = {
    createKeywords: Keyword[];
};

export type EditKeywordsState = {
    texts: string[];
    topicId: string;
};

export type EditKeywordsResponse = {
    updateKeywords: Keyword[];
};