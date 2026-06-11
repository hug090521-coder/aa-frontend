import { gql } from "graphql-request";

export const GET_SUMMARY = gql`
    mutation getSummary(
        $callId: ID!
		$segments: String!
		$type: String!
		$message: String
    ) {
        getSummary(
			callId: $callId
			segments: $segments
			type: $type
			message: $message
		) {
			id
            callId
            metadata
		}
    }
`;

export const REQUEST_CALL_SUMMARY = gql`
    mutation requestCallSummary(
        $callId: ID!
		$summaryTemplateId: ID!
		$transcripts: String
    ) {
        requestCallSummary(
			callId: $callId
			summaryTemplateId: $summaryTemplateId
			transcripts: $transcripts
		) {
			id
            callId
			summaryTemplateId
            metadata
			summaryTemplate {
				id
				name
				type
				createdAt
				active
				nodes {
					id
					name
					code
					description
				}
			}
		}
    }
`;

export const EDIT_SUMMARY_CM = gql`
    mutation editSummaryCM(
		$summaryId: ID!
		$newSummary: String!
    ) {
        editSummaryCM(
			summaryId: $summaryId
			newSummary: $newSummary
		) {
			id
            callId
			summaryTemplateId
            metadata
		}
    }
`;

export const SAVE_CALL_SUMMARY = gql`
    mutation saveCallSummary(
        $callId: ID!
		$summaryTemplateId: ID!
		$content: String!
    ) {
        saveCallSummary(
			callId: $callId
			summaryTemplateId: $summaryTemplateId
			content: $content
		) {
			id
            callId
			summaryTemplateId
            metadata
			summaryTemplate {
				id
				name
				type
				createdAt
				active
				nodes {
					id
					name
					code
					description
				}
			}
		}
    }
`;

export const GET_GENESYS_STATUS_BY_USERID = gql`
	query GetGenesysByUserId {
		getGenesysByUserId
	}
`
