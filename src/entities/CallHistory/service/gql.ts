import { gql } from "graphql-request";

export const GET_CALL_HISTORIES_BY_PAGE = gql`
    query CallHistory(
        $page: Int!
        $limit: Int!
        $type: String
        $agent: String
        $id: ID
        $phone: String
        $from: Timestamp,
        $to: Timestamp,
        $teamId: String,
        $tags: [String!],
        $orderBy: CallHistoryOrderByInput
    ) {
        callHistories(
            page: $page, 
            limit: $limit,
            type: $type,
            agentName: $agent,
            id: $id,
            phone: $phone,
            from: $from,
            to: $to,
            teamId: $teamId,
            tags: $tags,
            orderBy: $orderBy
        ) {
            id
            start
            phone
            mainSummary
            duration
            type
            agentId
            extension
            holdDuration
            sentiments
            groups
            agent
            tags
            info
        }
    }
`;

export const GET_CALL_HISTORIES_TOTAL = gql`
query CallHistoryTotal(
        $limit: Int!
        $type: String
        $agent: String
        $id: ID
        $phone: String
        $from: Timestamp,
        $to: Timestamp,
        $teamId: String,
        $tags: [String!],
    ) {
        callHistoriesTotal(
            limit: $limit,
            type: $type,
            agentName: $agent,
            id: $id,
            phone: $phone,
            from: $from,
            to: $to,
            teamId: $teamId,
            tags: $tags,
        ) {
            totalPage
            totalCallOutbound
            totalCallInbound
            totalCall
        }
    }
`

export const GET_GROUPS_IN_CALL_HISTORY = gql`
    query GroupsInCallHistory {
        groupsInCallHistory {
            id
            name
            type
            status
            code
            createdAt
            updatedAt
        }
    }
`