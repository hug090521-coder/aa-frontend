import { PermissionCode } from "@/@types/users";
import { Switch } from "@/components/shadcn/switch";
import { useCurrentUser, useUpdateReceiveAlertPopupService } from "@/entities/User/service/userService";
import { usePermissions } from "@/hooks/usePermissions";
import { useSettingStore } from "@/store/settingStore";
import useTranslation from "@/utils/hooks/useTranslation";


export const AlertPopupToggleShort = () => {
    const { t } = useTranslation();
    const { hasPermission } = usePermissions();
    // const { showAlertPopup, setShowAlertPopup } = useSettingStore((state) => state);
    const { data: currentUser } = useCurrentUser();
    const {
        mutate: mutateUpdateReceiveAlertPopup
    } = useUpdateReceiveAlertPopupService();

    const hasSettingAlertPermission = hasPermission(PermissionCode.VIEW_ALERT_POPUP)
    if (!hasSettingAlertPermission) {
        return <></>;
    }

    const setShowAlertPopup = (checked: boolean) => {
        mutateUpdateReceiveAlertPopup({
            userId: currentUser?.id || '',
            receiveAlertPopup: checked
        });
    }

    return (
        <div className="flex gap-2 mr-2">
            <div className="flex justify-between items-center gap-2 ">
                <div className="flex flex-col">
                    <span className="text-xs font-semibold text-black">
                        {t('settingHeader.alertPopupToggle.label')}
                    </span>
                </div>
                <Switch
                    // checked={showAlertPopup}
                    // onCheckedChange={setShowAlertPopup}
                    checked={currentUser?.receiveAlertPopup ?? false}
                    onCheckedChange={setShowAlertPopup}
                    className="data-[state=checked]:!bg-blue-primary "
                />
            </div>
            <span className="text-gray-200">|</span>
        </div>
    )
}