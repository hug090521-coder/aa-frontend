import {
    useMutation,
    type UseMutationResult,
    useQueryClient
} from "@tanstack/react-query";
import type { Role } from "../types/userRole";
import { graphClient } from "@/services/graphql/graphqlClient";
import { UPDATE_USER_ROLE } from "./gql";
import { roleByIdQueryKey, rolesByPageAndLimitQueryKey, rolesQueryKey } from "./userRoleService";
import { usersQueryKey } from "@/entities/User/service/userService";

export type EditRoleFormState = {
    id: string;
    name: string;
    permissions: string[];
};

export type EditRoleResponse = {
    updateUserRole: Role;
};

export const editRoleById = async (body: EditRoleFormState) => {
    const response = await graphClient.request<EditRoleResponse>(
        UPDATE_USER_ROLE,
        body,
    );
    return response.updateUserRole;
};

export const useEditUserRoleService = (): UseMutationResult<
    Role,
    unknown,
    EditRoleFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => editRoleById(body),
        onSuccess: () => {
            Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [rolesByPageAndLimitQueryKey],
                    refetchType: 'active',
                }),
                queryClient.invalidateQueries({
                    queryKey: [rolesQueryKey],
                    refetchType: 'active',
                }),
                queryClient.invalidateQueries({
                    queryKey: [roleByIdQueryKey],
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