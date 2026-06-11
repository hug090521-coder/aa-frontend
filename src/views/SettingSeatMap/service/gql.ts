import { gql } from "graphql-request";


export const CREATE_SEAT_MAP = gql`
  mutation CreateSeatMap($data: SeatGroupInput!) {
    createSeatMap(data: $data)
  }
`;

export const UPDATE_SEAT_MAP = gql`
  mutation UpdateSeatMap($data: SeatGroupInput!) {
    updateSeatMap(data: $data) 
  }
`;

export const GET_SEAT_MAPS_BY_PAGE = gql`
  query GetSeatMapsByPage(
        $page: Int!
        $limit: Int!
        $name: String
        $branch: String
        $createdAtFrom: Timestamp
        $createdAtTo: Timestamp
  ) {
    getSeatMapsByPage(
        page: $page, 
        limit: $limit,
        name: $name,
        branch: $branch
        createdAtFrom: $createdAtFrom,
        createdAtTo: $createdAtTo,
    ) {
        totalPage
        totalItem
        results {
          id
          name
          floor
          maxX
          maxY
          createdAt
          updatedAt
          branch
          seats {
            id
            x
            y
            code
            extension
          }
        }
    }
  }
`;

export const GET_ALL_BRANCHES = gql`
  query GetAllBranches {
    getAllBranches {
        branch
    }
}
`

export const GET_AGENTS_GROUP_BY_BRANCH = gql`
  query GetAllAgentGroupByBranch {
    getAllAgentGroupByBranch {
      branch
      seats {
        extension
        id
        code
      }
      usersByExtension {
        id
        username
        email
        firstName
        lastName
        avatarUrl
        status
        specialTracking
        refId
        extension
        statusGenesys
        groupId
        roleIds
        groupIds
        extension
      }
    }
}
`

export const GET_ALL_FLOORS = gql`
  query GetAllFloors {
    getAllFloors {
        floor
    }
}
`
export const DELETE_SEAT_MAP = gql`
  mutation deleteSeatMapById($id: ID!) {
      deleteSeatMapById(id: $id)
    }
`