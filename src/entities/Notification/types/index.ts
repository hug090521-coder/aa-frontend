import { type User } from "@/@types/users"

export type Notification = {
    stt: number,
    id: string,
    createdAt: number,
    updatedAt: number,
    title: string,
    message: string,
    type: string,
    triggerType: string,
    recipientGroupIds: string[],
    recipient: User[]
    read?: boolean
    readAt?: number
    actorId?: string
    actor?: User
}

export type NotificationsPageResponse = {
    notificationManuals: {
        totalPage: number,
        totalItem: number,
        results: Notification[],
    }
};

export type NotificationBellsResponse = {
    notifications: {
        notificationManual: Notification[],
        notificationAuto: Notification[],
        hasMore: boolean,
    }
};

export type NotificationGroupByCreatedAt = {
    createdAt: string,
    notifications: NotificationGroupByActor[]
}

export type NotificationGroupByActor = {
    email: string,
    // firstname: string,
    // lastname: string,
    notifications: Notification[]
}

export type CreateNotificationFormState = {
    title: string,
    message: string,
    recipientGroupIds: string[],
};

export type EditNotificationFormState = {
    id: string,
    title: string,
    message: string,
    recipientGroupIds: string[],
};

export const NotificationTriggerType = {
    MANUAL: 'manual',
    AUTO: 'auto',
}

export const NotificationRecipientType = {
    ALL: 'all',
    GROUP: 'group',
    ALL_USERS: 'allUsers'
}