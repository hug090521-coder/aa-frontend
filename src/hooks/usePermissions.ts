import { useCurrentUser } from '@/entities/User/service/userService';
import { PermissionCode } from '@/@types/users';

export const usePermissions = () => {
  const { data: currentUser } = useCurrentUser();
  
  const hasPermission = (permission: PermissionCode): boolean => {
    if (!currentUser?.permissions) {
      return false;
    }
    
    // If user has ALL permission, they can access everything
    if (currentUser.permissions.includes(PermissionCode.ALL)) {
      return true;
    }
    
    // Check if user has the specific permission
    return currentUser.permissions.includes(permission);
  };
  
  const hasAnyPermission = (permissions: PermissionCode[]): boolean => {
    if (!currentUser?.permissions) {
      return false;
    }
    
    // If user has ALL permission, they can access everything
    if (currentUser.permissions.includes(PermissionCode.ALL)) {
      return true;
    }
    
    // Check if user has any of the specified permissions
    return permissions.some(permission => currentUser.permissions!.includes(permission));
  };
  
  const hasAllPermissions = (permissions: PermissionCode[]): boolean => {
    if (!currentUser?.permissions) {
      return false;
    }
    
    // If user has ALL permission, they can access everything
    if (currentUser.permissions.includes(PermissionCode.ALL)) {
      return true;
    }
    
    // Check if user has all of the specified permissions
    return permissions.every(permission => currentUser.permissions!.includes(permission));
  };

  const hasPermissionAndRole = (permissions: PermissionCode[], roleCodes: string[]): boolean => {
    const userRolesCode = currentUser?.roles?.map(role => role.code)
    if (!currentUser?.permissions || !userRolesCode?.length) {
      return false;
    }

    // If user has ALL permission, they can access everything
    if (currentUser.permissions.includes(PermissionCode.ALL)) {
      return true;
    }

    const matchPermission = permissions.some(permission => currentUser.permissions!.includes(permission))
    const matchRole = roleCodes.some(code => userRolesCode!.includes(code))

    return matchPermission && matchRole
  }
  
  return {
    currentUser,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasPermissionAndRole
  };
};
