import { DataTable } from "@/components/template/DataTable/DataTable";
import { DataTableToolbar } from "@/components/template/DataTable/DataTableToolbar";
import { useUserGroupTable } from "../lib/useUserGroupTable";
import { UserGroupTableToolbarActions } from "./UserGroupTableToolbarActions";
import { EditUserGroupModal } from "./EditUserGroupModal";
import { DeleteUserGroupModal } from "./DeleteUserGroupModal";
import { PermissionCode } from "@/@types/users";
import { usePermissions } from "@/hooks/usePermissions";

export const UserGroupTable = () => {
    const { hasPermission } = usePermissions();

    const hasEditTeamPermission = hasPermission(PermissionCode.EDIT_TEAM);
    const hasDeleteTeamPermission = hasPermission(PermissionCode.DELETE_TEAM);

    const {
        table,
        rowAction,
        setRowAction,
        isLoading,
        filterFields,
    } = useUserGroupTable();

    return (
        <>
            <DataTable
                table={table}
                loading={isLoading}
            >
                <DataTableToolbar table={table} filterFields={filterFields}>
                    <UserGroupTableToolbarActions />
                </DataTableToolbar>
            </DataTable>
            {
                hasEditTeamPermission &&
                <EditUserGroupModal
                    open={rowAction?.type === "edit"}
                    onOpenChange={() => setRowAction(null)}
                    userGroupSelected={rowAction?.row?.original ?? null}
                />
            }
            {
                hasDeleteTeamPermission &&
                <DeleteUserGroupModal
                    open={rowAction?.type === "delete"}
                    onOpenChange={() => setRowAction(null)}
                    userGroupSelected={rowAction?.row?.original ?? null}
                />
            }
        </>
    )
}