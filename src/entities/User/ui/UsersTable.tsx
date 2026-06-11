import { useUsersTable } from "../lib/useUsersTable"
import { EditUserModal } from "./EditUserModal";
import { DeleteUserModal } from "./DeleteUserModal";
import { UserTableToolbarActions } from "./UserTableToolbarActions";
import { DataTable } from "@/components/template/DataTable/DataTable";
import { DataTableToolbar } from "@/components/template/DataTable/DataTableToolbar";

export const UsersTable = () => {

    const {
        table,
        rowAction,
        setRowAction,
        isLoading,
        filterFields,
        users,
        refetch
    } = useUsersTable();

    return (
        <>
            <DataTable
                table={table}
                loading={isLoading}
            >
                <DataTableToolbar table={table} filterFields={filterFields}>
                    <UserTableToolbarActions 
                        users={users}
                        onValidationComplete={() => refetch()}
                    />
                </DataTableToolbar>
            </DataTable>
            <EditUserModal
                isOpend={rowAction?.type === "edit"}
                setClose={() => setRowAction(null)}
                userData={rowAction?.row?.original ?? null}
            />
            <DeleteUserModal
                isOpend={rowAction?.type === "delete"}
                setClose={() => setRowAction(null)}
                userData={rowAction?.row?.original ?? null}
            />
        </>
    )
}