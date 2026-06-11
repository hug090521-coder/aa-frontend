import { usePermissions } from '@/hooks/usePermissions';
import { PermissionCode } from '@/@types/users';

export const useSummaryTemplatePermissions = () => {
  const { hasPermission } = usePermissions();
  
  const canConfigSummaryTemplate = hasPermission(PermissionCode.SUMMARY_TEMPLATE_CONFIG);
  const canViewSummaryTemplate = hasPermission(PermissionCode.VIEW_SUMMARY_TEMPLATE);
  
  return {
    canConfigSummaryTemplate,
    canViewSummaryTemplate,
    // Các tính năng cụ thể của Summary Template Config
    canCreateSummaryTemplate: canConfigSummaryTemplate,
    canEditSummaryTemplate: canConfigSummaryTemplate,
    canDeleteSummaryTemplate: canConfigSummaryTemplate,
    canDuplicateSummaryTemplate: canConfigSummaryTemplate,
    canSetDefaultSummaryTemplate: canConfigSummaryTemplate,
    canToggleActiveSummaryTemplate: canConfigSummaryTemplate,
    canFilterSummaryTemplate: canConfigSummaryTemplate,
  };
};
