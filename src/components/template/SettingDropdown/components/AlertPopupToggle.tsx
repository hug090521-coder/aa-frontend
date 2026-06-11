import { PermissionCode } from "@/@types/users";
import { Switch } from "@/components/shadcn/switch";
import { usePermissions } from "@/hooks/usePermissions";
import { useSettingStore } from "@/store/settingStore";
import useTranslation from "@/utils/hooks/useTranslation";


export const AlertPopupToggle = () => {
    const { t } = useTranslation();
    const { hasPermission } = usePermissions();
    const { showAlertPopup, setShowAlertPopup } = useSettingStore((state) => state);

    const hasSettingAlertPermission = hasPermission(PermissionCode.VIEW_ALERT_POPUP)

    if (!hasSettingAlertPermission) {
        return <></>;
    }

    return (
        <div className="flex justify-between items-center w-full gap-6">
            <div className="flex flex-col">
                <h3 className="text-sm font-semibold">
                    {t('settingHeader.alertPopupToggle.label')}
                </h3>
                <p className="text-xs">
                    {t('settingHeader.alertPopupToggle.description')}
                </p>
            </div>
            <Switch
                checked={showAlertPopup}
                onCheckedChange={setShowAlertPopup}
                className="data-[state=checked]:!bg-blue-primary"
            />
        </div>
    )
}