import { gql } from 'graphql-request';

export const GET_ALL_ROLES = gql`
	query {
		roles {
			id
			name
			code
		}
	}
`;

export const GET_PERMISSIONS = gql`
	query GetPermissions {
		getPermissions
	}
`;

export const GET_ROLE_BY_ID = gql`
	query Role($id: String!) {
		role(id: $id) {
			id
			code
			name
			description
			permissions
		}
	}
`;

export const GET_ROLES_BY_PAGE = gql`
	query RolesPaging(
		$nameOrderBy: Sort
		$search: String
		$page: Int!
		$limit: Int!
	) {
		rolesPaging(
			page: $page
			limit: $limit
			search: $search
			orderBy: { name: $nameOrderBy }
		) {
			totalPage
			totalItem
			roles {
				id
				code
				name
				description
				permissions
			}
		}
	}
`;

export const CREATE_USER_ROLE = gql`
	mutation CreateUserRole($name: String!, $permissions: [String!]!) {
		createUserRole(name: $name, permissions: $permissions) {
			id
			code
			name
			description
			permissions
		}
	}
`;

export const UPDATE_USER_ROLE = gql`
	mutation UpdateUserRole(
		$id: ID!
		$name: String!
		$permissions: [String!]!
	) {
		updateUserRole(id: $id, name: $name, permissions: $permissions) {
			id
			code
			name
			description
			permissions
		}
	}
`;

export const DELETE_ROLE_BY_ID = gql`
	mutation DeleteRole($id: String!) {
		deleteRole(id: $id)
	}
`;