import {
    useMutation,
    useQueryClient,
    type UseMutationResult,
} from '@tanstack/react-query';
import { graphClient } from '@/services/graphql/graphqlClient';
import { CREATE_USER_GROUP } from './gql';
import type { CreateUserGroupFormState, UserGroup } from '../types/user-group';
import { userGroupsQueryKey } from './userGroupService';


export const createUserGroup = async (body: CreateUserGroupFormState) => {
    const { name, code, status, leaderIds, memberIds } = body;
    const response = await graphClient.request<{ createUserGroup: UserGroup }>(
        CREATE_USER_GROUP,
        {
            name, code, status, leaderIds, memberIds
        },
    );
    return response.createUserGroup;
};

export const useCreateUserGroupService = (): UseMutationResult<
    unknown,
    unknown,
    CreateUserGroupFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => createUserGroup(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [userGroupsQueryKey],
                refetchType: 'active',
            }),
    });
};
