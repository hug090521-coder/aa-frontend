import {
    useMutation,
    useQueryClient,
    type UseMutationResult,
} from '@tanstack/react-query';
import { graphClient } from '@/services/graphql/graphqlClient';
import { UPDATE_USER_GROUP } from './gql';
import type { EditUserGroupFormState, UserGroup } from '../types/user-group';
import { userGroupsQueryKey } from './userGroupService';


export const editUserGroup = async (body: EditUserGroupFormState) => {
    const { groupId, name, code, status, leaderIds, memberIds } = body;
    const response = await graphClient.request<{ updateUserGroup: UserGroup }>(
        UPDATE_USER_GROUP,
        {
            groupId, name, code, status, leaderIds, memberIds
        },
    );
    return response.updateUserGroup;
};

export const useEditUserGroupService = (): UseMutationResult<
    unknown,
    unknown,
    EditUserGroupFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => editUserGroup(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [userGroupsQueryKey],
                refetchType: 'active',
            }),
    });
};
