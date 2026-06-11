import type { User } from "@/@types/users";

export type Log = {
    id: string;
    user: User;
    userId: string;
    action: string;
    createdAt: number;
    updatedAt: number;
    description: string;
    type: string;
};

export type LogResponse = {
    logs: {
        logs: Log[];
        totalItem: number;
        totalPage: number;
    };
};

export type OrderBy = {
    field: string;
    direction: "asc" | "desc";
}
