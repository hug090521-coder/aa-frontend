
import { type Table } from "@tanstack/react-table"
import type { SummaryTemplate } from "../types"
import { DatePickerRange } from "@/components/shadcn/date-picker-range"
import useTranslation from "@/utils/hooks/useTranslation"
import React, { useState } from "react"
import { CreateSummaryTemplateModal } from "./CreateSummaryTemplateModal"
import { Button } from "@/components/shadcn/button"
import { IoMdAdd } from "react-icons/io"
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper"
import { PermissionCode } from "@/@types/users"
import { type DataTableFilterField } from "@/@types/data-table"
import { DataTableFacetedFilter } from "@/components/template/DataTable/DataTableFacetedFilter"
import { Input } from "@/components/shadcn/input";
import { X } from "lucide-react"

interface SummaryTemplateTableToolbarActionsProps<TData> {
    table: Table<SummaryTemplate>,
    filterFields?: DataTableFilterField<TData>[];
}

export function SummaryTemplateTableToolbarActions<TData>({
    table,
    filterFields = [],
}: SummaryTemplateTableToolbarActionsProps<TData>) {
    const { t } = useTranslation();
    const isFiltered = table.getState().columnFilters.length > 0;
    const { searchableColumns, filterableColumns } = React.useMemo(() => {
        return {
            searchableColumns: filterFields.filter((field) => !field.options),
            filterableColumns: filterFields.filter((field) => field.options),
        };
    }, [filterFields]);
    const [isOpenCreateModal, setIsOpenCreateModal] = useState<boolean>(false)

    return (
        <div className="flex items-center gap-2">
            {/* <Button
                variant={'outline'}
                size={'icon'}
            >
                <CiSearch />
            </Button> */}
            <div className="flex flex-1 items-center gap-2">
                {filterableColumns.length > 0 &&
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
                    )}
                {searchableColumns.length > 0 &&
                    searchableColumns.map(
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
                                    className="h-8 w-40 lg:w-64"
                                />
                            )
                    )}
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
            </div>
            <RequiredPermissionsWrapper
                permissions={PermissionCode.VIEW_SUMMARY_TEMPLATE}
            >
                <DatePickerRange
                    placeholder={t("common.datePickerRangePlaceholder")}
                />
            </RequiredPermissionsWrapper>
            <RequiredPermissionsWrapper
                permissions={PermissionCode.SUMMARY_TEMPLATE_CONFIG}
            >
                <CreateSummaryTemplateModal
                    isOpened={isOpenCreateModal}
                    onOpen={val => setIsOpenCreateModal(val)}
                >
                    <Button
                        variant={'primary'}
                        size={'default'}
                    >
                        <IoMdAdd />
                        {t("summaryTemplate.addNew")}
                    </Button>
                </CreateSummaryTemplateModal>
            </RequiredPermissionsWrapper>
        </div>
    )
}
