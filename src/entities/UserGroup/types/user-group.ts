export type UserGroup = {
    id: string,
    name: string,
    status: string,
    code?: string,
    createdAt: number,
    updatedAt: number,
    userOnGroup: UserOnGroup[]
}

export type UserOnGroup = {
    role: "leader" | "member",
    user: User
}

export const ROLE_ON_GROUP = {
    LEADER: 'leader',
    MEMBER: 'member'
}


export type UserGroupsResponse = {
    userGroups: {
        userGroups: UserGroup[];
        totalItem: number;
        totalPage: number;
    };
};

export type CreateUserGroupFormState = {
    name: string;
    code?: string;
    status: string
    leaderIds?: string[]
    memberIds?: string[]
};

export type EditUserGroupFormState = CreateUserGroupFormState & {
    groupId: string;
};

export const USER_GROUP_STATUS = {
    ACTIVE: "active",
    INACTIVE: "inactive",
}

export const USER_GROUP_STATUS_COLOR: Record<string, string> = {
    [USER_GROUP_STATUS.ACTIVE]: 'bg-green-50 text-green-500',
    [USER_GROUP_STATUS.INACTIVE]: 'bg-orange-50 text-orange-500',
};
