import * as React from "react"
import type { Table } from "@tanstack/react-table"

import { cn } from "@/lib/utils"


import type { DataTableFilterField } from "@/@types/data-table"

interface CallHistoryTableToolbarProps<TData>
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
     *   {
     *     id: 'status',
     *     label: 'Status',
     *     options: [
     *       { label: 'Active', value: 'active', icon: ActiveIcon, count: 10 },
     *       { label: 'Inactive', value: 'inactive', icon: InactiveIcon, count: 5 }
     *     ]
     *   }
     * ]
     */
    filterFields?: DataTableFilterField<TData>[]
}

export function CallHistoryTableToolbar<TData>({
    table,
    filterFields = [],
    children,
    className,
    ...props
}: CallHistoryTableToolbarProps<TData>) {
    const isFiltered = table.getState().columnFilters.length > 0

    // Memoize computation of searchableColumns and filterableColumns
    const { searchableColumns, filterableColumns } = React.useMemo(() => {
        return {
            searchableColumns: filterFields.filter((field) => !field.options),
            filterableColumns: filterFields.filter((field) => field.options),
        }
    }, [filterFields])

    return (
        <div
            className={cn(
                "flex flex-col w-full items-center justify-center gap-1.5 overflow-auto p-[1px]",
                className
            )}
            {...props}
        >
            {children}
        </div >
    )
}
