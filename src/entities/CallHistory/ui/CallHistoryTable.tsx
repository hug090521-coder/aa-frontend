import { DataTable } from "@/components/template/DataTable/DataTable";
import { useCallHistoryTable } from "../lib/useCallHistoryTable";
import { CallHistoryTableToolbar } from "./CallHistoryTableToolbar";
import { CallHistoryTableToolbarActions } from "./CallHistoryTableToolbarActions";
import { CallHistoryTableToolbarFilter } from "./CallHistoryTableToolbarFilter";

export const CallHistoryTable = () => {
    const {
        table,
        isLoading,
        filterFields,
    } = useCallHistoryTable();

    return (
        <>
            <DataTable
                table={table}
                loading={isLoading}
                columnIds={["duration"]}
            >
                <CallHistoryTableToolbar
                    table={table}
                    filterFields={filterFields}
                >
                    <CallHistoryTableToolbarActions table={table} filterFields={filterFields} />
                    <CallHistoryTableToolbarFilter
                        table={table}
                        filterFields={filterFields}
                    />
                </CallHistoryTableToolbar>
            </DataTable >

        </>
    )
}