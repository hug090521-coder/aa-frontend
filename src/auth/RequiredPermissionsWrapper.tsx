import { type FC, type PropsWithChildren, type ReactNode } from 'react';

import useTranslation from '@/utils/hooks/useTranslation';
import { useCurrentUser } from '@/entities/User/service/userService';
import { type PermissionCode } from '@/@types/users';
import { checkUserPermissions } from '@/utils/util';

interface RequiredPermissionsWrapperProps {
	permissions: PermissionCode[] | PermissionCode;
	roleCodes?: string[];
	placeholder?: ReactNode;
	redirect?: boolean;
	bypass?: boolean;
	disabled?: boolean;
}
export const RequiredPermissionsWrapper: FC<
	PropsWithChildren<RequiredPermissionsWrapperProps>
> = ({ children, permissions, roleCodes, placeholder, disabled }) => {
	const { t } = useTranslation();
	const { data } = useCurrentUser();

	if (!data || disabled) return <>{children}</>;

	if (!data.permissions || data.permissions.length === 0) {
		return <div className="text-sm text-center pt-8">{t('noRoles')}</div>;
	}

	if (!checkUserPermissions(data.permissions!, permissions)) {
		return placeholder || null;
	}

	if (roleCodes) {
		const userRolesCode = data?.roles?.map(role => role.code)
		const matchRole = roleCodes.some(code => userRolesCode!.includes(code))
		const matchPermission = checkUserPermissions(data.permissions!, permissions)

		if (!matchRole || !matchPermission) return placeholder || null;
	}

	return <>{children}</>;
};
