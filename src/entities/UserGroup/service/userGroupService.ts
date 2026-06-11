import { graphClient } from "@/services/graphql/graphqlClient";
import type { UserGroup, UserGroupsResponse } from "../types/user-group";
import { GET_USER_GROUP_LIST, GET_USER_GROUPS_BY_PAGE, GET_USER_LIST } from "./gql";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { type User } from "@/@types/users";

export const userGroupsQueryKey = 'userGroups';
export const userListQueryKey = 'userList';
export const userGroupListQueryKey = 'userGroupList';

export const useUserGroups = (
    page: number,
    limit: number,
    search?: string,
) =>
    useQuery({
        queryKey: [userGroupsQueryKey, search, page, limit],
        queryFn: () =>
            fetchUserGroupsByPageAndLimit(page, limit, search),
        placeholderData: keepPreviousData,
    });


export const fetchUserGroupsByPageAndLimit = async (
    page: number,
    limit: number,
    search?: string,
) => {
    const response = await graphClient.request<UserGroupsResponse>(
        GET_USER_GROUPS_BY_PAGE,
        { search, page, limit },
    );
    return response.userGroups;
};

export const fetchUserList = async () => {
    const response = await graphClient.request<{ userList: User[] }>(
        GET_USER_LIST,
    );
    return response.userList;
};
export const useUserList = () =>
    useQuery({
        queryKey: [userListQueryKey],
        queryFn: () =>
            fetchUserList(),
        placeholderData: keepPreviousData,
    });


export const fetchUserGroupList = async () => {
    const response = await graphClient.request<{ userGroupsList: UserGroup[] }>(
        GET_USER_GROUP_LIST,
    );
    return response.userGroupsList;
};
export const useUserGroupList = () =>
    useQuery({
        queryKey: [userGroupListQueryKey],
        queryFn: () =>
            fetchUserGroupList(),
        placeholderData: keepPreviousData,
    });
