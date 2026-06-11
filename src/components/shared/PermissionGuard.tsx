import React from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { type PermissionCode } from '@/@types/users';

interface PermissionGuardProps {
  permission: PermissionCode | PermissionCode[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
  requireAll?: boolean; // If true, user must have ALL permissions. If false, user needs ANY permission
}

/**
 * PermissionGuard component - conditionally renders children based on user permissions
 * 
 * @param permission - Single permission or array of permissions to check
 * @param fallback - Optional component to render when permission is denied
 * @param children - Components to render when permission is granted
 * @param requireAll - When checking multiple permissions, whether user needs ALL (true) or ANY (false)
 */
export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  fallback = null,
  children,
  requireAll = false
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();
  
  let hasAccess = false;
  
  if (Array.isArray(permission)) {
    hasAccess = requireAll 
      ? hasAllPermissions(permission)
      : hasAnyPermission(permission);
  } else {
    hasAccess = hasPermission(permission);
  }
  
  return hasAccess ? <>{children}</> : <>{fallback}</>;
};

export default PermissionGuard;
