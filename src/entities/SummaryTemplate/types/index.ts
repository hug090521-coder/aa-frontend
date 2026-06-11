
export type Node = {
    id: string,
    name: string,
    code: string,
    nodeGroupId: string,
    description?: string,
}

export type SummaryTemplate = {
    id: string,
    name: string,
    type: string,
    direction: string,
    nodeGroupName?: string,
    createdAt: number,
    updatedAt: number,
    active: boolean,
    isDefault: boolean,
    deleted: boolean,
    nodes?: Node[]
}

export type SummaryTemplatesResponse = {
    summaryTemplates: {
        results: SummaryTemplate[];
        totalItem: number;
        totalPage: number;
    };
};

export type SummaryTemplatesComboboxResponse = {
    summaryTemplatesCombobox: SummaryTemplate[];
};

export type NodeGroupsResponse = {
    nodeGroups: [
        {
            id: string;
            name: string;
            code: string;
            direction: string;
            nodes: Node[]
        }
    ];
};

export type CreateSummaryTemplateFormState = {
    name: string;
    type: string;
    direction: string;
    nodeIds?: string[];
};

export type UpdateSummaryTemplateFormState = {
    id: string;
    name: string;
    type: string;
    direction: string;
    nodeIds?: string[];
};

export type UpdateSummaryTemplateActiveState = {
    id: string;
    active: boolean;
};

export type SetDefaultSummaryTemplateState = {
    id: string;
    isDefault: boolean;
};

export type DuplicateSummaryTemplateState = {
    id: string;
    name: string;
};


export type CreateSummaryTemplateResponse = {
    createSummaryTemplate: SummaryTemplate;
};

export type UpdateSummaryTemplateResponse = {
    updateSummaryTemplate: SummaryTemplate;
};

export type UpdateSummaryTemplateActiveResponse = {
    updateSummaryTemplateActive: SummaryTemplate;
};

export type SetDefaultSummaryTemplateResponse = {
    setDefaultSummaryTemplate: SummaryTemplate;
};

export type DuplicateSummaryTemplateResponse = {
    duplicateSummaryTemplate: SummaryTemplate;
};

export const SUMMARY_TYPE = {
    FULL: "FULL",
    MAIN: "MAIN",
    BOTH: "BOTH"
}

export const SUMMARY_TYPE_LABEL = {
    [SUMMARY_TYPE.FULL]: "summaryTemplate.summaryTemplateType.FULL",
    [SUMMARY_TYPE.MAIN]: "summaryTemplate.summaryTemplateType.MAIN",
    [SUMMARY_TYPE.BOTH]: "summaryTemplate.summaryTemplateType.BOTH",
};