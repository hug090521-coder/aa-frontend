import { gql } from "graphql-request";

export const CREATE_SUMMARY_REPORT = gql`
    mutation createSummaryReport(
        $summaryId: ID!
        $callId: String!
        $templateId: String!
        $newContent: String!
        $nodeErrors: String!
    ) {
        createSummaryReport(
            summaryId: $summaryId
            callId: $callId
            templateId: $templateId
            newContent: $newContent
            nodeErrors: $nodeErrors
        ) {
            id
            createdAt
            updatedAt
            callId
            templateId
            authorId
            nodeErrors
        }
    }
`;

