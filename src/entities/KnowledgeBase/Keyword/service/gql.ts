import { gql } from "graphql-request";

export const CREATE_NEW_KEYWORDS = gql`
    mutation createKeywords(
        $texts: [String!]!
        $topicId: String!
    ) {
        createKeywords(
            texts: $texts
            topicId: $topicId
        ) {
            id
        }
    }
`;

export const UPDATE_KEYWORDS = gql`
    mutation updateKeywords(
        $texts: [String!]!
        $topicId: String!
    ) {
        updateKeywords(
            texts: $texts
            topicId: $topicId
        ) {
            id
        }
    }
`;