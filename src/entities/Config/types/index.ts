
export type Alert = {
    id: string,
    name: string,
    type: string,
    metadata: string,
}

export type AlertsResponse = {
    alerts: {
        results: Alert[];
        totalItem: number;
        totalPage: number;
    };
};

export type EditAlertFormState = {
    id: string,
    name?: string,
    type?: string,
    metadata: string,
};

export type EditAlertResponse = {
    updateAlert: Alert;
};

export const ALERT_TYPE = {
    Emotion: "Emotion",
    Length: "Length",
    Keywords: "Keywords",
    Holdcall: "Holdcall",
    ConcurrentAccess: "ConcurrentAccess",
}

export const KEYWORD_TYPE = {
    Agent: "agent",
    Customer: "customer",
    Both: "both",
}

export type Keyword = {
    id: string,
    text: string,
    type: string,
}