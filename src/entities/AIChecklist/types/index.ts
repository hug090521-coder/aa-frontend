
export type AIChecklist = {
    id: string;
    createdAt: number;
    updatedAt: number;
    name: string;
    type: string;
    method: string;
    active: boolean;
    order: number;
    direction: string;
    keywords: string[];
}

export type AIChecklistsResponse = {
    aiChecklists: {
        results: AIChecklist[];
        totalItem: number;
        totalPage: number;
        total: number;
        totalCallin: number;
        totalCallout: number;
    };
};

export type CreateAIChecklistFormState = {
    name: string,
    type: string,
    method: string,
    keywords: string[],
    direction: string,
};

export type EditAIChecklistFormState = {
    id: string,
} & CreateAIChecklistFormState;

export const AIChecklistType = {
    STATIC: 'static',
    DYNAMIC: 'dynamic',
}

export const AIChecklistMethod = {
    AND: 'AND',
    OR: 'OR',
}

export type ReorderAIChecklistFormState = {
    ids: string[],
    direction: string,
};