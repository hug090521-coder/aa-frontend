import { graphClient } from "@/services/graphql/graphqlClient";
import { useMutation, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import { CHECK_REF_ID, EDIT_USER } from "./gql";
import { usersQueryKey } from "./userService";

export type EditUserFormState = {
    id: string;
    roleIds: string[];
    groupIds: string[];
    refId?: string;
};

export const editUser = async (body: EditUserFormState) => {
    const { id, roleIds, groupIds, refId } = body;
    const response = await graphClient.request(EDIT_USER, {
        userId: id,
        roleIds,
        groupIds,
        refId,
    });
    return response;
};

export const useEditUserService = (): UseMutationResult<
    unknown,
    unknown,
    EditUserFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => editUser(body),
        onSettled: () =>
            Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [usersQueryKey],
                    refetchType: 'active',
                }),
                // queryClient.invalidateQueries({
                //     queryKey: [currentUserQuery],
                //     refetchType: 'active',
                // }),
            ]),
    });
};

export const checkRefId = async (
    userId: string,
    refId: string,
) => {
    const response = await graphClient.request<{ checkRefId: boolean }>(
        CHECK_REF_ID,
        { userId, refId },
    );
    return response.checkRefId;
};