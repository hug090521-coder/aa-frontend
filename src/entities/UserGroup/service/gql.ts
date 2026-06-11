import { gql } from "graphql-request";

export const GET_USER_GROUPS_BY_PAGE = gql`
    query userGroups(
        $search: String
        $page: Int!
        $limit: Int!
        $orderBy: UserGroupsOrderByInput
    ) {
        userGroups(
            search: $search
            page: $page
            limit: $limit
            orderBy: $orderBy
        ) {
            userGroups {
                id
                name
                status
                code
                createdAt
                updatedAt
                userOnGroup {
                    role
                    user {
                        id
                        username
                        email
                        firstName
                        lastName
                        avatarUrl
                        roles {
                            code
                        }
                    }
                }
            }
            totalItem
            totalPage
        }
    }
`;

export const GET_USER_LIST = gql`
    query userList {
        userList {
            id
            username
            email
            firstName
            lastName
            avatarUrl
            roles {
                code
            }
        }
    }
`;

export const GET_USER_GROUP_LIST = gql`
    query userGroupsList {
        userGroupsList {
            id
            name
            status
            code
        }
    }
`;

export const CREATE_USER_GROUP = gql`
    mutation createUserGroup (
        $name: String!
        $status: String!
        $code: String
        $leaderIds: [ID]
        $memberIds: [ID]
    ) {
        createUserGroup (
            input: {
                name: $name
                status: $status
                code: $code
                leaderIds: $leaderIds
                memberIds: $memberIds
            }
        ) {
            id
            name
            status
            code
        }
    }
`;

export const UPDATE_USER_GROUP = gql`
    mutation updateUserGroup (
        $groupId: String!
        $name: String!
        $status: String!
        $code: String
        $leaderIds: [ID]
        $memberIds: [ID]
    ) {
        updateUserGroup (
            input: {
                groupId: $groupId
                name: $name
                status: $status
                code: $code
                leaderIds: $leaderIds
                memberIds: $memberIds
            }
        ) {
            id
            name
            status
            code
        }
    }
`;

export const DELETE_USER_GROUP = gql`
    mutation deleteUserGroup (
        $id: ID!
    ) {
        deleteUserGroup (
            id: $id
        ) {
            id
        }
    }
`;
