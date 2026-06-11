import { DataTable } from "@/components/template/DataTable/DataTable";
import { DataTableToolbar } from "@/components/template/DataTable/DataTableToolbar";
import { useNotificationTable } from "../lib/useNotificationTable";
import { CreateNotificationModal } from "./CreateNotificationModal";
import { Button } from "@/components/shadcn/button";
import { IoMdAdd } from "react-icons/io";
import useTranslation from "@/utils/hooks/useTranslation";
import { useState } from "react";
import { DeleteNotificationModal } from "./DeleteNotificationModal";
import { EditNotificationModal } from "./EditNotificationModal";
import { PermissionCode, RoleCodes } from "@/@types/users";
import { DatePickerRange } from "@/components/shadcn/date-picker-range";
import { usePermissions } from "@/hooks/usePermissions";

export const NotificationTable = () => {
    const { t } = useTranslation();
    const { hasPermissionAndRole } = usePermissions();
    const hasConfigNotificationPermission = hasPermissionAndRole([PermissionCode.NOTIFICATION_CONFIG], [RoleCodes.Admin, RoleCodes.SUPER_ADMIN, RoleCodes.SV, RoleCodes.Head])

    const [isOpenCreateModal, setIsOpenTopicModal] = useState<boolean>(false)

    const {
        table,
        filterFields,
        rowAction,
        setRowAction,
        isLoading,
    } = useNotificationTable();

    return (
        <>
            <DataTable
                table={table}
                loading={isLoading}
            >
                <DataTableToolbar table={table} filterFields={filterFields}>
                    <DatePickerRange
                        placeholder={t(
                        "common.datePickerRangePlaceholder"
                        )}
                    />
                    {
                        hasConfigNotificationPermission &&
                        <CreateNotificationModal
                            isOpened={isOpenCreateModal}
                            onClose={(val) => setIsOpenTopicModal(val)}
                        >
                                <Button
                                    variant={'primary'}
                                    size={'sm'}
                                    >
                                    <IoMdAdd />
                                    {t("notificationTable.btnAdd")}
                                </Button>
                        </CreateNotificationModal>
                    }
                </DataTableToolbar>
            </DataTable>
            {
                hasConfigNotificationPermission && 
                <>
                    <EditNotificationModal
                        open={rowAction?.type === "edit"}
                        onOpenChange={() => setRowAction(null)}
                        notificationSelected={rowAction?.row?.original ?? null}
                    />
                    <DeleteNotificationModal
                        open={rowAction?.type === "delete"}
                        onOpenChange={() => setRowAction(null)}
                        notificationSelected={rowAction?.row?.original ?? null}
                    />
                </>
            }
        </>
    )
}