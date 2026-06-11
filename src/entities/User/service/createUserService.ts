import {
	useMutation,
	useQueryClient,
	type UseMutationResult,
} from '@tanstack/react-query';
import { graphClient } from '@/services/graphql/graphqlClient';
import { CREATE_NEW_USER } from './gql';
import type { CreateUserFormState, CreateUserResponse } from '../types/user';
import { usersQueryKey } from './userService';

export const createUser = async (body: CreateUserFormState) => {
	const { email, roleIds, avatarUrl, firstName, lastName, username, refId } = body;
	const response = await graphClient.request<CreateUserResponse>(
		CREATE_NEW_USER,
		{
			email,
			roleIds,
			avatarUrl,
			firstName,
			lastName,
			username,
			refId,
		},
	);
	return response.createAndAssignUser;
};

export const useCreateUserService = (): UseMutationResult<
	unknown,
	unknown,
	CreateUserFormState
> => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (body) => createUser(body),
		onSettled: () =>
			queryClient.invalidateQueries({
				queryKey: [usersQueryKey],
				refetchType: 'active',
			}),
	});
};
