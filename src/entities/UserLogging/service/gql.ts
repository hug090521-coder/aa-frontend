import { gql } from "graphql-request";

export const GET_LOGS_BY_PAGE = gql`
  query logs(
    $page: Int!
    $limit: Int!
    $from: Timestamp
    $to: Timestamp
    $types: [String!]
    $roles: [String!]
    $description: String
    $orderBy: OrderByInput
  ) {
    logs(
      page: $page
      limit: $limit
      from: $from
      to: $to
      types: $types
      roles: $roles
      description: $description
      orderBy: $orderBy
    ) {
        logs {
            id
            createdAt
            updatedAt
            description
            action
            type
            user {
                id
                username
                email
                firstName
                lastName
                avatarUrl
                status
                roleIds
                roles {
                    id
                    code
                    name
                    description
                }
            }
            userId
        }
        totalItem
        totalPage
    }
  }
`;