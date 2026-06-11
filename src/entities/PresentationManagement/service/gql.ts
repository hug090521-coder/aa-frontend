import { gql } from "graphql-request";

export const GET_SEAT_MAPS = gql`
  query GetSeatMaps($branch: String) {
      getSeatMaps(branch: $branch) {
          id
          name
          floor
          branch
          createdAt
          maxX
          maxY
          seats {
            id
            x
            y
            code
            extension
          }
          usersByExtension {
            id
            username
            email
            firstName
            lastName
            avatarUrl
            status
            extension
            statusGenesys
            genesysData
            roleIds
            groupIds
            specialTracking
        }
      }
  }
`

export const REORDER_SEAT_MAPS = gql`
  mutation ReorderSeatMaps($orderSeatMaps: [OrderSeatGroup!]!) {
    reorderSeatMaps(orderSeatMaps: $orderSeatMaps)
}
`

