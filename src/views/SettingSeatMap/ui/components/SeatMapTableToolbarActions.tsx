import { type Table } from "@tanstack/react-table";
import { DatePickerRange } from "@/components/shadcn/date-picker-range";
import useTranslation from "@/utils/hooks/useTranslation";

import { type DataTableFilterField } from "@/@types/data-table";
import { InputIcon } from "@/components/shadcn/input-icon";
import { Search, X } from "lucide-react";
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper";
import { PermissionCode } from "@/@types/users";
import { Button } from "@/components/shadcn/button";
import { IoMdAdd } from "react-icons/io";
import FilterByBranch from "./FilterByBranch";
import { useMemo } from "react";
import { DataTableFacetedFilter } from "@/components/template/DataTable/DataTableFacetedFilter";

interface Props<TData> {
  table: Table<TData>;
  filterFields?: DataTableFilterField<TData>[];
  onCreate: () => void;
}

export function SeatMapTableToolbarActions({
  table,
  filterFields = [],
  onCreate,
}: Props<SeatMap>) {
  const { t } = useTranslation();
  const isFiltered = table.getState().columnFilters.length > 0;
  const { searchableColumns, filterableColumns } = useMemo(() => {
    return {
      searchableColumns: filterFields.filter((field) => !field.options),
      filterableColumns: filterFields.filter((field) => field.options),
    };
  }, [filterFields]);
  return (
    <div className="flex items-center gap-2 mt-0.5">
      {searchableColumns.length > 0 &&
        searchableColumns.map(
          (column) =>
            table.getColumn(column.id) && (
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
                className="w-[300px]"
                startIcon={<Search size={18} />}
              />
            )
        )}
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
      {isFiltered && (
        <Button
          aria-label="Reset filters"
          variant="ghost"
          className="h-8 px-2 lg:px-3"
          onClick={() => table.resetColumnFilters()}
        >
          {t('common.reset')}
          <X className="ml-2 size-4" aria-hidden="true" />
        </Button>
      )}
      <FilterByBranch />
      <DatePickerRange placeholder={t("common.datePickerRangePlaceholder")} />
      <RequiredPermissionsWrapper permissions={PermissionCode.LAYOUT_CONFIG}>
        <Button variant={"primary"} size={"default"} onClick={onCreate}>
          <IoMdAdd />
          {t("settingSeatMap.table.addNew")}
        </Button>
      </RequiredPermissionsWrapper>
    </div>
  );
}
