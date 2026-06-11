import { gql } from "graphql-request";


export const GET_NOTIFICATIONS_MANUAL = gql`
    query notificationManuals(
        $page: Float!
        $limit: Float!
        $createdAtFrom: Timestamp
        $createdAtTo: Timestamp
        $title: String
        $orderBy: NotificationManualOrderByInput
    ) {
        notificationManuals(
            page: $page
            limit: $limit
            createdAtFrom: $createdAtFrom,
            createdAtTo: $createdAtTo,
            title: $title
            orderBy: $orderBy
        ) {
            totalPage
            totalItem
            results {
                id
                createdAt
                updatedAt
                title
                message
                type
                recipient {
                    email
                    avatarUrl
                }
                recipientGroupIds
            }
        }
    }
`;

export const CREATE_NEW_NOTIFICATION = gql`
    mutation createNotification(
        $title: String!
        $message: String!
        $recipientGroupIds: [String]!
    ) {
        createNotification(
            data: {
                title: $title
                message: $message
                recipientGroupIds: $recipientGroupIds
            }
        ) {
            id
        }
    }
`;

export const EDIT_NOTIFICATION = gql`
    mutation editNotification(
        $id: ID!
        $title: String!
        $message: String!
        $recipientGroupIds: [String]!
    ) {
        editNotification(
            id: $id
            data: {
                title: $title
                message: $message
                recipientGroupIds: $recipientGroupIds
            }
        ) {
            id
        }
    }
`;

export const DELETE_NOTIFICATION = gql`
	mutation deleteNotification($id: ID!) {
		deleteNotification(id: $id)
	}
`;

export const GET_COUNT_NOTIFICATION = gql`
	query countNotification {
		countNotification {
            totalManualNew
            totalAutoNew
            totalManual
            totalAuto
        }
	}
`;

export const GET_ALL_NOTIFICATIONS = gql`
    query notifications (
        $page: Float!
        $limit: Float!
    ) {
        notifications (
            page: $page
            limit: $limit
        ) {
            notificationManual {
                id
                createdAt
                updatedAt
                title
                message
                type
                triggerType
                read
                readAt
                actorId
                actor {
                    email
                    firstName
                    lastName
                    avatarUrl
                }
            }
            notificationAuto {
                id
                createdAt
                updatedAt
                title
                message
                type
                triggerType
                read
                readAt
                actorId
                actor {
                    email
                    firstName
                    lastName
                    avatarUrl
                }
            }
            hasMore
        }
    }
`;

export const MAKE_NOTIFICATION_ALL_READ = gql`
    mutation makeNotificationAllRead (
        $type: String!
    ) {
        makeNotificationAllRead (
            type: $type
        )
    }
`;

export const MAKE_NOTIFICATION_READ = gql`
    mutation makeNotificationRead (
        $notificationId: String!
    ) {
        makeNotificationRead (
            notificationId: $notificationId
        )
    }
`;