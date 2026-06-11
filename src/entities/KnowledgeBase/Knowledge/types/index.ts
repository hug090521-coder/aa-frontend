
export type Knowledge = {
    id: string,
    name: string,
    content: string,
    topicId: string,
}

export type CreateKnowledgeState = {
    name: string,
    content: string,
    topicId: string,
};

export type CreateKnowledgeResponse = {
    createKnowledgeBase: Knowledge;
};

export type EditKnowledgeState = {
    id: string,
    // name: string,
    content: string,
    topicId: string,
};

export type EditKnowledgeResponse = {
    updateKnowledgeBase: Knowledge;
};