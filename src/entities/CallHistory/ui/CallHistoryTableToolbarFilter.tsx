import { Button } from "@/components/shadcn/button"
import { Input } from "@/components/shadcn/input"

import { LuSettings } from "react-icons/lu";
import { HiOutlineAdjustmentsHorizontal } from "react-icons/hi2";
import type { Table } from "@tanstack/react-table";
import type { DataTableFilterField } from "@/@types/data-table";
import CallHistoryFilterPopover from "./CallHistoryFilterPopover";
import { useState } from "react";
import useTranslation from "@/utils/hooks/useTranslation";



interface CallHistoryTableToolbarFilterProps<TData>
    extends React.HTMLAttributes<HTMLDivElement> {
    table: Table<TData>
    /**
     * An array of filter field configurations for the data table.
     * When options are provided, a faceted filter is rendered.
     * Otherwise, a search filter is rendered.
     *
     * @example
     * const filterFields = [
     *   {
     *     id: 'name',
     *     label: 'Name',
     *     placeholder: 'Filter by name...'
     *   },
     * ]
     */
    filterFields?: DataTableFilterField<TData>[]
}

export function CallHistoryTableToolbarFilter<TData>({
    table,
    filterFields = [],
}: CallHistoryTableToolbarFilterProps<TData>) {
    const {t} = useTranslation()
    const [openFilterPopover, setOpenFilterPopover] = useState<boolean>(false)

    return (
        <div className="flex w-full items-center justify-between gap-2">
            <CallHistoryFilterPopover open={openFilterPopover} onOpenChange={setOpenFilterPopover} table={table}>
                <Button
                    variant={'outline'}
                    size={'sm'}
                    className="text-black"
                >
                    <HiOutlineAdjustmentsHorizontal />
                    {t('agentManagement.callListTable.filter.label')}
                    <span className="border border-gray-200 h-full w-[1px]" />
                    <LuSettings />
                </Button>
            </CallHistoryFilterPopover>
            {filterFields.length > 0 &&
                filterFields
                    .filter((field) => !field.options)
                    .map(
                        (column) =>
                            table.getColumn(column.id ? String(column.id) : "") && (
                                <Input
                                    key={String(column.id)}
                                    placeholder={column.placeholder}
                                    value={
                                        (table
                                            .getColumn(String(column.id))
                                            ?.getFilterValue() as string) ?? ""
                                    }
                                    onChange={(event) =>
                                        table
                                            .getColumn(String(column.id))
                                            ?.setFilterValue(event.target.value)
                                    }
                                    className="h-8 w-full lg:w-full"
                                />
                            )
                    )}

            {/* <Button
                variant={'primary'}
                size={'sm'}
            >
                <LuSearch />
                Tìm kiếm
            </Button> */}

        </div>
    )

}