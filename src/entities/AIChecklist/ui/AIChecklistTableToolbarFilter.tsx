
import { type Table } from "@tanstack/react-table"
import { DatePickerRange } from "@/components/shadcn/date-picker-range"
import useTranslation from "@/utils/hooks/useTranslation"

import { type DataTableFilterField } from "@/@types/data-table"
import { InputIcon } from "@/components/shadcn/input-icon"
import { Search, X } from "lucide-react"
import { useMemo } from "react"
import { DataTableFacetedFilter } from "@/components/template/DataTable/DataTableFacetedFilter"
import { Button } from "@/components/shadcn/button"

interface Props<TData>
    extends React.HTMLAttributes<HTMLDivElement> {
    table: Table<TData>,
    filterFields?: DataTableFilterField<TData>[]
}

export function AIChecklistTableToolbarFilter<AIChecklist>({
    table,
    filterFields = [],
    children,
}: Props<AIChecklist>) {
    const { t } = useTranslation();
    const isFiltered = table.getState().columnFilters.length > 0;

    const { searchableColumns, filterableColumns } = useMemo(() => {
        return {
            searchableColumns: filterFields.filter((field) => !field.options),
            filterableColumns: filterFields.filter((field) => field.options),
        };
    }, [filterFields]);

    return (
        <div className="w-full flex items-center justify-end gap-2 mt-0.5">
            {searchableColumns.length > 0 &&
                searchableColumns.map(
                    (column) =>
                        table.getColumn(column.id ? String(column.id) : "") && (
                            <InputIcon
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
                                className=" w-[300px]"
                                startIcon={
                                    <Search size={18} />
                                }
                            />
                        )
                )}
            {/* {filterableColumns.length > 0 &&
                filterableColumns.map(
                    (column) =>
                        table.getColumn(column.id ? String(column.id) : "") && (
                            <DataTableFacetedFilter
                                key={String(column.id)}
                                column={table.getColumn(column.id ? String(column.id) : "")}
                                title={column.label}
                                options={column.options ?? []}
                            />
                        )
                )} */}
            {/* {isFiltered && (
                <Button
                    aria-label="Reset filters"
                    variant="ghost"
                    className="h-8 px-2 lg:px-3"
                    onClick={() => table.resetColumnFilters()}
                >
                    {t('common.reset')}
                    <X className="ml-2 size-4" aria-hidden="true" />
                </Button>
            )} */}
            <DatePickerRange
                placeholder={t("common.datePickerRangePlaceholder")}
            />
            {children}
        </div>
    )
}
