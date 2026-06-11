import {
    useMutation,
    useQueryClient,
    type UseMutationResult,
} from '@tanstack/react-query';
import { graphClient } from '@/services/graphql/graphqlClient';
import { DELETE_USER_GROUP } from './gql';
import type { UserGroup } from '../types/user-group';
import { userGroupsQueryKey } from './userGroupService';


export const deleteUserGroup = async (id: string) => {
    const response = await graphClient.request<{ deleteUserGroup: UserGroup }>(
        DELETE_USER_GROUP,
        {
            id
        },
    );
    return response.deleteUserGroup;
};

export const useDeleteUserGroupService = (): UseMutationResult<
    unknown,
    unknown,
    string
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => deleteUserGroup(id),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [userGroupsQueryKey],
                refetchType: 'active',
            }),
    });
};
