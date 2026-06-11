import { graphClient } from '@/services/graphql/graphqlClient';
import type {
	PermissonsResponse,
	RoleResponse,
	// RoleSortingOrder,
	RolesPagingResponse,
	RolesResponse,
} from '../types/userRole';
import {
	GET_ALL_ROLES,
	GET_PERMISSIONS,
	GET_ROLE_BY_ID,
	GET_ROLES_BY_PAGE,
} from './gql';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

export const rolesQueryKey = 'roles';
export const roleByIdQueryKey = 'roleById';
export const rolesByPageAndLimitQueryKey = 'rolesByPageAndLimit';
export const permissionsQueryKey = 'permissions';

export const fetchAllRoles = async () => {
	const response = await graphClient.request<RolesResponse>(GET_ALL_ROLES);
	return response.roles;
};

export const fetchPermissions = async () => {
	const response =
		await graphClient.request<PermissonsResponse>(GET_PERMISSIONS);
	return response.getPermissions;
};

export const fetchRoleById = async (id?: string) => {
	const response = await graphClient.request<RoleResponse>(GET_ROLE_BY_ID, {
		id,
	});
	return response.role;
};

export const fetchRolesByPageAndLimit = async (
	// orderBy: RoleSortingOrder,
	search: string,
	activePage: number,
	limit: number,
) => {
	const response = await graphClient.request<RolesPagingResponse>(
		GET_ROLES_BY_PAGE,
		{ search, page: activePage, limit: limit },
	);
	return response.rolesPaging;
};

export const useRoles = () =>
	useQuery({
		queryKey: [rolesQueryKey],
		queryFn: fetchAllRoles,
	});

export const usePermissions = () =>
	useQuery({
		queryKey: [permissionsQueryKey],
		queryFn: fetchPermissions,
	});

export const useRoleById = (id?: string) =>
	useQuery({
		queryKey: [roleByIdQueryKey, id],
		enabled: !!id,
		queryFn: () => fetchRoleById(id),
	});

export const useRolesByPageAndLimit = (
	// orderBy: RoleSortingOrder,
	search: string,
	activePage: number,
	limit: number,
) =>
	useQuery({
		queryKey: [
			rolesByPageAndLimitQueryKey,
			// orderBy,
			search,
			activePage,
			limit,
		],
		queryFn: () =>
			fetchRolesByPageAndLimit(search, activePage, limit),
		placeholderData: keepPreviousData,
	});
