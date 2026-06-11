import { DataTable } from "@/components/template/DataTable/DataTable";
import { DataTableToolbar } from "@/components/template/DataTable/DataTableToolbar";
import { useUserLoggingTable } from "../lib/useUserLoggingTable";
import { UserLoggingToolbarActions } from "./UserLoggingToolbarActions";


export const UserLoggingTable = () => {

    const {
        table,
        isLoading,
        filterFields,
    } = useUserLoggingTable();


    return (
        <DataTable
            table={table}
            loading={isLoading}
        >
            <DataTableToolbar table={table} filterFields={filterFields}>
                <UserLoggingToolbarActions table={table} />
            </DataTableToolbar>
        </DataTable>
    );
}