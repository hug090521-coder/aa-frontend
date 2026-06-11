import { useMemo } from 'react'
import isEmpty from 'lodash/isEmpty'
import { PermissionCode, RoleCodes } from '@/@types/users';
import { useCurrentUser } from '@/entities/User/service/userService';

// List permission cần đi kèm với role
const PERMISSION_ROLE_MAPPING: Record<string, string[]> = {
  [PermissionCode.VIEW_AI_GUIDANCE]: [RoleCodes.Admin, RoleCodes.SUPER_ADMIN, RoleCodes.SV, RoleCodes.Head],
}; 

function useAuthority(
    userAuthority: string[] = [],
    authority: string[] = [],
    emptyCheck = false,
) {
    const { 
        data: userData,
    } = useCurrentUser();

    const userRolesCode = useMemo(() => {
        if (userData?.roles) {
            return userData.roles.map(role => role.code)
        }
        return [];
    }, [userData])

    const roleMatched = useMemo(() => {
        return userAuthority.some((permission) => {
            if (permission === PermissionCode.ALL) return true;

            if (authority.includes(permission)) {
                const requiredRoles = PERMISSION_ROLE_MAPPING[permission];

                // Nếu không có yêu cầu role đặc biệt -> pass
                if (!requiredRoles) return true;

                // Nếu có yêu cầu role -> kiểm tra user có ít nhất 1 role phù hợp không
                return userRolesCode.some((role) => requiredRoles.includes(role));
            }

            return false;
        })
    }, [authority, userAuthority, userRolesCode])

    if (
        isEmpty(authority) ||
        isEmpty(userAuthority) ||
        typeof authority === 'undefined'
    ) {
        return !emptyCheck
    }

    return roleMatched
}

export default useAuthority
