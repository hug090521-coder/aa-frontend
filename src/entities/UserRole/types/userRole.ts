import { type PermissionCode } from "@/@types/users";

export enum RoleCode {
	AGENT = 'Agent',
	VIEWER = 'VIEWER',
	SUPPORT = 'SUPPORT',
	QA = 'QA',
	QC = 'QC',
	SUPER_ADMIN = 'SUPER_ADMIN',
	IT_ADMIN = 'IT_ADMIN',
	CM = 'CM',
}

export type Role = {
	id: string;
	name: string;
	code: string;
	permissions?: PermissionCode[];
};

export type RolesResponse = {
	roles: Role[];
};

export type RolesPagingResponse = {
	rolesPaging: {
		roles: Role[];
		totalItem: number;
		totalPage: number;
	};
};

// export type RoleSortingOrder = {
// 	nameOrderBy: Nullable<Sort>;
// };

export type PermissonsResponse = {
	getPermissions: string[];
};

export type RoleResponse = {
	role: Role;
};
