import { useUserRoleTable } from "../lib/useUserRoleTable"
import { DeleteUserRoleModal } from "./DeleteUserRoleModal";
import { DataTable } from "@/components/template/DataTable/DataTable";
import { DataTableToolbar } from "@/components/template/DataTable/DataTableToolbar";
import { EditUserRoleModal } from "./EditUserRoleModal";

export const UserRolesTable = () => {

    const {
        table,
        rowAction,
        setRowAction,
        isLoading,
        filterFields,
    } = useUserRoleTable();

    return (
        <>
            <DataTable
                table={table}
                loading={isLoading}
            >
                <DataTableToolbar table={table} filterFields={filterFields}>
                    {/* <UserRoleTableToolbarActions /> */}
                </DataTableToolbar>
            </DataTable>
            <EditUserRoleModal
                isOpend={rowAction?.type === "edit"}
                setClose={() => setRowAction(null)}
                roleData={rowAction?.row?.original ?? null}
            />
            <DeleteUserRoleModal
                isOpend={rowAction?.type === "delete"}
                setClose={() => setRowAction(null)}
                roleData={rowAction?.row?.original ?? null}
            />
        </>
    )
}