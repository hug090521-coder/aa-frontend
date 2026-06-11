
import { type Table } from "@tanstack/react-table"
import { useMemo, useState } from "react"
import { Button } from "@/components/shadcn/button"
import { CiImport } from "react-icons/ci";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs"
import { TableViewOptions } from "./components/TableViewOptions"
import type { DataTableFilterField } from "@/@types/data-table"
import { exportCallHistory } from "../service/callHistoryService";
import type { CallHistory } from "../types";
import { useCurrentUser } from "@/entities/User/service/userService";
import { PermissionCode } from "@/@types/users";
import { Loader2} from "lucide-react";
import { usePermissions } from "@/hooks/usePermissions";
import { useTranslation } from "react-i18next";
import { Tooltip } from "@/components/ui";

interface CallHistoryTableToolbarActionsProps {
    table: Table<CallHistory>,
    filterFields: DataTableFilterField<CallHistory>[]
}

export function CallHistoryTableToolbarActions({
    table,
    filterFields,
}: CallHistoryTableToolbarActionsProps) {
    const { t, i18n } = useTranslation();
    const { data: userData } = useCurrentUser();
    const { hasPermission } = usePermissions();
    const hasExportCallHistoryPermission = hasPermission(PermissionCode.EXPORT_CALL_LIST)
    const [isLoadingExport, setIsLoadingExport] = useState(false);
    const column = table.getColumn("type");
    const unknownValue = column?.getFilterValue() as string[] | undefined;
    const selectedValues = new Set(
        Array.isArray(unknownValue) ? unknownValue : []
    )
    const rows = table.getRowModel().rows;
    const [activeTab, setActiveTab] = useState<string>(unknownValue ? unknownValue?.[0] : 'all');
    // const [isLoadingExport, setIsLoadingExport] = useState(false);


    const filterFieldByType = useMemo(() => {
        return filterFields.find((field) => field.id === "type");
    }, [filterFields]);


    const onValueChangeCallType = (value: string) => {
        setActiveTab(value);
        selectedValues.clear();
        selectedValues.add(value);
        column?.setFilterValue(Array.from(selectedValues));
    }

    const handleExport = async () => {
        setIsLoadingExport(true);
        await exportCallHistory(userData?.email ?? "", i18n.language);
        setIsLoadingExport(false);
    };

    return (
        <div className="flex w-full items-center justify-between gap-2">
            <div >
                <Tabs
                    defaultValue={activeTab}
                    onValueChange={onValueChangeCallType}
                >
                    <TabsList className="flex gap-2 w-fit px-1 ">
                        {
                            filterFieldByType?.options?.map((option, index) => (
                                <TabsTrigger
                                    key={index}
                                    value={option.value}
                                >
                                    {/* {option.label} ({formatTotalCall(option.count)}) */}
                                    {option.label} ({option.count})
                                </TabsTrigger>
                            ))
                        }
                    </TabsList>
                </Tabs>
            </div>
            <div className="flex items-center justify-end gap-2 text-black select-none">
                {
                    hasExportCallHistoryPermission &&
                    <Tooltip title={t('callHistory.callHistoryTable.tooltipExport')} className="text-xs">
                        <Button
                            variant={'outline'}
                            size={'sm'}
                            className="text-black"
                            onClick={handleExport}
                            disabled={isLoadingExport || !(rows.length > 0)}
                        >
                            <CiImport />
                            {t("callHistory.callHistoryTable.exportCalls")}
                            {isLoadingExport &&<Loader2 className="animate-spin" />}
                        </Button>
                    </Tooltip>
                }
                <TableViewOptions table={table} />
            </div>
        </div>
    )
}
