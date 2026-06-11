import { graphClient } from "@/services/graphql/graphqlClient";
import { DELETE_USER } from "./gql";
import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { usersQueryKey } from "./userService";

export const deleteUserById = async (userId: string) => {
    const response = await graphClient.request(DELETE_USER, {
        userId,
    });
    return response;
};

export const useDeleteUserService = (): UseMutationResult<
    unknown,
    unknown,
    string
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (userId) => deleteUserById(userId),
        onSettled: () => {
            queryClient.invalidateQueries({
                queryKey: [usersQueryKey],
                refetchType: 'active',
            });
        },
    });
};