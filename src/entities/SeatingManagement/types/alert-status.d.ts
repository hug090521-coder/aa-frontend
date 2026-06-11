type TAlertStatus = {
    callId: string;
    raiseHand: TRaiseHand;
    alertList: TAlertList[];
}

type TRaiseHandState = {
    callId: string;
    raiseHand: TRaiseHand;
}

type TRaiseHand = {
    isActive: boolean;
    count: number;
    lastRaiseTime: string; // ISO string
    expireAt: number; // milliseconds
};

type TAlertListState = {
    agentId: string;
    alertList: {
        rawAlert: TAlertList[];
        currentAlert: TAlertList[];
    };
}

type TAlertList = {
    type: string;
    timestamp: number;
    metadata?: Record<string, unknown>;
}