import { graphClient } from '@/services/graphql/graphqlClient';
import { useQuery, keepPreviousData, useQueryClient, useMutation, type UseMutationResult } from '@tanstack/react-query';
import type { CurrentUserResponse, UpdateUserReceiveAlertPopupState, UsersResponse } from '../types/user';
import { GET_CURRENT_USER, GET_USERS_BY_PAGE, UPDATE_USER_RECEIVE_ALERT_POPUP } from './gql';
import { flatMap, uniq } from 'lodash';
import { PermissionCode } from '@/@types/users';

export const usersQueryKey = 'users';
export const currentUserQuery = 'currentUser';


export const useUsersByPageAndLimit = (
    activePage: number,
    limit: number,
    search?: string,
    groupIds?: string[],
) =>
    useQuery({
        queryKey: [usersQueryKey, search, activePage, limit, groupIds],
        queryFn: () =>
            fetchUsersByPageAndLimit(activePage, limit, search, groupIds),
        placeholderData: keepPreviousData,
    });



export const fetchUsersByPageAndLimit = async (
    activePage: number,
    limit: number,
    search?: string,
    groupIds?: string[],
) => {
    const response = await graphClient.request<UsersResponse>(
        GET_USERS_BY_PAGE,
        { search, page: activePage, limit, groupIds },
    );
    return response.users;
};


export const fetchCurrentUser = async () => {
    const response =
        await graphClient.request<CurrentUserResponse>(GET_CURRENT_USER);

    response.currentUser.permissions = uniq(
        flatMap(response.currentUser.roles, 'permissions'),
    );

    if (response.currentUser.permissions.includes(PermissionCode.ALL)) {
        response.currentUser.permissions = [PermissionCode.ALL];
    }

    return response.currentUser;
};


export const useCurrentUser = () =>
    useQuery({
        queryKey: [currentUserQuery],
        queryFn: fetchCurrentUser,
        staleTime: Infinity,          // dữ liệu luôn “fresh”
        refetchOnWindowFocus: false,  // không refetch khi đổi tab
        refetchOnReconnect: false,
    });


export const updateUserReceiveAlertPopup = async (body: UpdateUserReceiveAlertPopupState) => {
    const { userId, receiveAlertPopup } = body;
    const response = await graphClient.request(UPDATE_USER_RECEIVE_ALERT_POPUP, {
        userId, receiveAlertPopup
    });
    return response;
};

export const useUpdateReceiveAlertPopupService = (): UseMutationResult<
    unknown,
    unknown,
    UpdateUserReceiveAlertPopupState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => updateUserReceiveAlertPopup(body),
        onSettled: () =>
            Promise.all([
                queryClient.invalidateQueries({
                    queryKey: [currentUserQuery],
                    refetchType: 'active',
                }),
            ]),
    });
};