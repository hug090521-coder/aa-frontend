import {
    useMutation,
    useQueryClient,
    type UseMutationResult,
} from "@tanstack/react-query";
import type { Role } from "../types/userRole";
import { graphClient } from "@/services/graphql/graphqlClient";
import { CREATE_USER_ROLE } from "./gql";
import { rolesByPageAndLimitQueryKey, rolesQueryKey } from "./userRoleService";

export type CreateUserRoleFormState = {
    name: string;
    permissions: string[];
};

export type CreateUserRoleResponse = {
    createUserRole: Role;
};

export const createRole = async (body: CreateUserRoleFormState) => {
    const response = await graphClient.request<CreateUserRoleResponse>(
        CREATE_USER_ROLE,
        body,
    );
    return response.createUserRole;
};

export const useCreateUserRoleService = (): UseMutationResult<
    Role,
    unknown,
    CreateUserRoleFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => createRole(body),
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
            ]);
        },
    });
};
