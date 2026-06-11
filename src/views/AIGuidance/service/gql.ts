import { gql } from "graphql-request"

export const CREATE_AI_GUIDANCE = gql`
    mutation CreateAIGuidance ($data: AiGuidanceInput!){
        createAIGuidance(data: $data) {
            id
            name
            groupId
            guidanceTags {
                id
                name
                type
                signal
                emotion
                condition
                sentimentScore
                emotionScore
                role
                keywords
                description
            }
        }
}
`

export const GET_AI_GUIDANCES_BY_PAGE = gql`
    query getAIGuidancesByPage(
      $page: Int!
      $limit: Int!
      $name: String
      $createdAtFrom: Timestamp
      $createdAtTo: Timestamp
    ) {
        getAIGuidancesByPage(
            page: $page, 
            limit: $limit,
            name: $name,
            createdAtFrom: $createdAtFrom,
            createdAtTo: $createdAtTo,
          ) {
              totalPage
              totalItem
              results {
              id
              name
              groupId,
              active,
              createdAt,
              updatedAt,
              groupName,
              guidanceTags {
                  id
                  name
                  type
                  signal
                  emotion
                  condition
                  sentimentScore
                  emotionScore
                  role
                  keywords
                  description
              }
            }
        }
    }
`

export const DELETE_AI_GUIDANCE = gql`
    mutation deleteAiGuidanceById($id: ID!) {
		  deleteAiGuidanceById(id: $id)
	  }
`

export const EDIT_AI_GUIDANCE = gql`
    mutation UpdateAiGuidanceById($data: AiGuidanceInput!) {
        updateAiGuidanceById(data: $data)
    }
`

export const UPDATE_AI_GUIDANCE_ACTIVE = gql`
  mutation updateAiGuidanceActive(
    $id: ID!
    $active: Boolean!
    $groupId: String!
  ) {
    updateAiGuidanceActive(
      id: $id,
      active: $active
      groupId: $groupId
    ) {
      id
      name
      createdAt
      active
    }
  }
`;

export const GET_AI_GUIDANCES_ACTIVE = gql`
  query GetAllAiGuidancesActive {
    getAllAiGuidancesActive {
        id
        name
        groupId
        active
        createdAt
    }
  }
`

export const DUPLICATE_AI_GUIDANCE = gql`
  mutation duplicateAiGuidance($data: DuplicateAiGuidance!){
    duplicateAiGuidance(data: $data)
  }
`