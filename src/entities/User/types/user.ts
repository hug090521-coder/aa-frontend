import type { User } from "@/@types/users";

export type UsersResponse = {
    users: {
        users: User[];
        totalItem: number;
        totalPage: number;
    };
};

export type CreateUserFormState = {
    roleIds: string[];
    email: string;
    userId?: string | null
    username?: string | null
    firstName?: string | null
    lastName?: string | null
    avatarUrl?: string | null
    refId?: string | null
};

export type CreateUserResponse = {
    createAndAssignUser: User;
};

export type CurrentUserResponse = {
    currentUser: User;
};

export type UpdateUserReceiveAlertPopupState = {
    userId: string,
    receiveAlertPopup: boolean
};