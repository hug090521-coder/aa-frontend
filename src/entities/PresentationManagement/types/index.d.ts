type TGenesysStatus = {
    userId: string;
    displayStatus: string;
    currentStatus: TCurrentGenesysStatus
    extension: string;
};

type TGenesysNewExtension = {
    userId: string;
    newExtension: string;
};

type TWarningLabel = {
    id: string;
    name: string;
    description: string;
    type: string;
    active: boolean;
};

type TAgent = {
    id: string;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    avatarUrl: string;
    status: string;
    roleIds: string[];
    groupIds: string[];
    specialTracking: boolean;
};

type TDirectionCall = "Callin" | "Callout";

type User = {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
    username: string;
    email: string;
    status: string;
    roles: Role[];
    roleIds: string[];
    permissions?: PermissionCode[];
    refId?: string;
    groupIds?: string[];
    groups: UserGroup[]
    specialTracking: boolean;
    // lastCall: TCall;
    extension?: string;
    statusGenesys?: string;
    genesysData?: TCurrentGenesysStatus;
    statusChangedTime?: number;
    lastCallTime?: number;
    receiveAlertPopup?: boolean;
};

type TCurrentGenesysStatus = {
    status: string;
    timestamp: number;
}

type AlertState = "raise-hand" | "warning"
interface PresentCard {
    status: 'in-call' | 'end-call' | 'isAnonymous' | 'isBlank';
    user?: User,
    extension: string;
    userInCall?: TCall,
}

type SeatMapResponse = {
    getSeatMaps: (SeatMap & { usersByExtension: User[] })[]
}

type Direction = "left" | "right" | "up" | "down"