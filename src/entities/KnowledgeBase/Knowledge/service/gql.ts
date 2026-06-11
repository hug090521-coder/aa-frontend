import { gql } from "graphql-request";

export const CREATE_NEW_KNOWLEDGE = gql`
    mutation createKnowledgeBase(
        $name: String!
        $content: String!
        $topicId: String!
    ) {
        createKnowledgeBase(
            name: $name
            content: $content
            topicId: $topicId
        ) {
            id
        }
    }
`;

export const EDIT_KNOWLEDGE = gql`
	mutation updateKnowledgeBase(
        $id: ID!
        $content: String!
	) {
		updateKnowledgeBase(
			id: $id
			content: $content
		) {
            id
            name
            content
		}
	}
`;