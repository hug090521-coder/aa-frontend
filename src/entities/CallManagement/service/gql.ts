import { gql } from "graphql-request";

export const GET_CALL_LIST = gql`
  query Calls(
    $page: Int!
    $limit: Int!
    $status: String!
    $agentName: String
    $specialTracking: Boolean
    $groupId: String
  ) {
    calls(
      page: $page
      limit: $limit
      status: $status
      agentName: $agentName
      specialTracking: $specialTracking
      groupId: $groupId
    ) {
      totalPage
      totalItem
      results {
        segments {
          id
          createdAt
          updatedAt
          callId
          channel
          index
          start
          end
          transcript
          transcriptNorm
          sentimentLabel
          sentimentScore
          conf
          metadata
        }
        id
        createdAt
        updatedAt
        start
        end
        phone
        agentId
        workingId
        agent {
          id
          username
          email
          firstName
          lastName
          avatarUrl
          status
          roleIds
          groupIds
          specialTracking
          roles {
            id
            code
            name
            description
            permissions
          }
        }
        status
        type
        sentiments
      }
    }
  }
`;
