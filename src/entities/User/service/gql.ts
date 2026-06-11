import { gql } from "graphql-request";


export const GET_USERS_BY_PAGE = gql`
	query getUserPagings(
		$search: String
		$page: Int!
		$limit: Int!
		$groupIds: [String!]
	) {
		users(
			search: $search
			page: $page
			limit: $limit
			groupIds: $groupIds
		) {
			users {
				id
				firstName
				lastName
				username
				status
				avatarUrl
				email
				refId
				roles {
					id
					name
					permissions
				}
				roleIds
				groups {
					id
					name
					status
					code
				}
				groupIds
			}
			totalItem
			totalPage
		}
	}
`;

export const CREATE_NEW_USER = gql`
	mutation createAndAssignUser(
		$email: String!
		$roleIds: [String!]!
		$avatarUrl: String
		$firstName: String
		$lastName: String
		$username: String
		$refId: String

	) {
		createAndAssignUser(
			email: $email
			roleIds: $roleIds
			avatarUrl: $avatarUrl
			firstName: $firstName
			lastName: $lastName
			username: $username
			refId: $refId
		) {
			id
			firstName
			lastName
			username
			email
			avatarUrl
			refId
			roles {
				id
				code
				name
			}
		}
	}
`;

export const EDIT_USER = gql`
	mutation updateUserRoles(
		$userId: ID!
		$roleIds: [String!]!
		$groupIds: [String!]!
		$refId: String
	) {
		updateUserRoles(id: $userId, roleIds: $roleIds, groupIds: $groupIds, refId: $refId)
	}
`;

export const DELETE_USER = gql`
	mutation removeUser($userId: ID!) {
		removeUser(id: $userId) {
			id
			firstName
			lastName
			username
			email
			avatarUrl
		}
	}
`;


export const GET_CURRENT_USER = gql`
	query {
		currentUser {
			id
			firstName
			lastName
			username
			email
			avatarUrl
			roles {
				id
				code
				name
				permissions
			}
			roleIds
			groupIds
			groups {
				id
				name
				# type
				# parentId
				# status
				code
				# createdAt
				# updatedAt
			}
			permissions
			receiveAlertPopup
		}
	}
`;

export const CHECK_REF_ID = gql`
	query checkRefId(
			$userId: ID!
			$refId: String!
		) {
		checkRefId(userId: $userId, refId: $refId)
	}
`;

export const UPDATE_USER_RECEIVE_ALERT_POPUP = gql`
  mutation updateReceiveAlertPopup($userId: ID!, $receiveAlertPopup: Boolean!) {
    updateReceiveAlertPopup(userId: $userId, receiveAlertPopup: $receiveAlertPopup)
  }
`;