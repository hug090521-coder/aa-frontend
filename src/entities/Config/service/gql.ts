import { gql } from "graphql-request";

export const GET_ALERTS = gql`
    query alerts(
        $page: Int!
        $limit: Int!
    ) {
        alerts(
            page: $page
            limit: $limit
        ) {
            results {
                id
                name
                type
                metadata
            }
            totalItem
            totalPage
        }
    }
`;

export const UPDATE_ALERT = gql`
    mutation updateAlert(
        $id: ID!
        $name: String
        $type: String
        $metadata: String!
    ) {
        updateAlert(
            id: $id
            name: $name
            type: $type
            metadata: $metadata
        ) {
            id
            name
            type
            metadata
        }
    }
`;

export const GET_MAX_NOTI_DISPLAY_TIME = gql`
    query maxNotiDisplayTime {
        maxNotiDisplayTime
    }
`;