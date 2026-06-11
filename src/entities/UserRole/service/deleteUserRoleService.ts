import { useMutation, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import { DELETE_ROLE_BY_ID } from "./gql";
import { graphClient } from "@/services/graphql/graphqlClient";
import { roleByIdQueryKey, rolesByPageAndLimitQueryKey, rolesQueryKey } from "./userRoleService";
import { usersQueryKey } from "@/entities/User/service/userService";

export const deleteRoleById = async (id: string) => {
    const response = await graphClient.request(DELETE_ROLE_BY_ID, { id });
    return response;
};

export const useDeleteUserRoleService = (): UseMutationResult<
    unknown,
    unknown,
    string
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => deleteRoleById(id),
        onSuccess: () => {
            Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [roleByIdQueryKey],
                    refetchType: 'active',
                }),
                queryClient.invalidateQueries({
                    queryKey: [rolesByPageAndLimitQueryKey],
                    refetchType: 'active',
                }),
                queryClient.invalidateQueries({
                    queryKey: [rolesQueryKey],
                    refetchType: 'active',
                }),
                queryClient.invalidateQueries({
                    queryKey: [usersQueryKey],
                    refetchType: 'active',
                }),
            ]);
        },
    });
};