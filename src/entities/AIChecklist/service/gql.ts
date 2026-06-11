import { gql } from "graphql-request";

export const GET_AI_CHECKLISTS_BY_PAGE = gql`
    query aiChecklists(
        $page: Int!
        $limit: Int!
        $name: String
        $direction: String
        $createdAtFrom: Timestamp
        $createdAtTo: Timestamp
    ) {
        aiChecklists(
            page: $page, 
            limit: $limit,
            name: $name,
            direction: $direction,
            createdAtFrom: $createdAtFrom,
            createdAtTo: $createdAtTo,
        ) {
            totalPage
            totalItem
            total
            totalCallin
            totalCallout
            results {
                id
                createdAt
                updatedAt
                name
                type
                method
                active
                order
                direction
                keywords
            }
        }
    }
`;

export const CREATE_AI_CHECKLIST = gql`
    mutation createAIChecklist (
        $name: String!
        $type: String!
        $method: String!
        $direction: String!
        $keywords: [String]!
    ) {
        createAIChecklist (
            data: {
                name: $name
                type: $type
                method: $method
                direction: $direction
                keywords: $keywords
            }
        ) {
            id
        }
    }
`;

export const EDIT_AI_CHECKLIST = gql`
    mutation editAIChecklist (
        $id: ID!
        $name: String!
        $type: String!
        $method: String!
        $direction: String!
        $keywords: [String]!
    ) {
        editAIChecklist (
            id: $id
            data: {
                name: $name
                type: $type
                method: $method
                direction: $direction
                keywords: $keywords
            }
        ) {
            id
        }
    }
`;

export const DELETE_AI_CHECKLIST = gql`
	mutation deleteAIChecklist($id: ID!) {
		deleteAIChecklist(id: $id)
	}
`;

export const TOGGLE_AI_CHECKLIST_ACTIVE = gql`
	mutation toggleAIChecklistActive(
        $id: ID!
        $active: Boolean!
        $direction: String!
    ) {
		toggleAIChecklistActive(
            id: $id
            active: $active
            direction: $direction
        ) {
            id
        }
	}
`;

export const REORDER_AI_CHECKLISTS = gql`
	mutation reorderAIChecklists(
        $ids: [ID!]!
        $direction: String!
    ) {
		reorderAIChecklists(
            ids: $ids
            direction: $direction
        ) {
            id
        }
	}
`;

export const GET_AI_CHECKLISTS_ACTIVE = gql`
    query aiChecklistsActive(
        $direction: String!
    ) {
        aiChecklistsActive(
            direction: $direction
        ) {
            id
            createdAt
            updatedAt
            name
            type
            method
            active
            order
            keywords
        }
    }
`;