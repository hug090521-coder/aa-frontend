import { type Table } from "@tanstack/react-table";
import type { DataTableFilterField } from "@/@types/data-table";
import { PermissionCode, RoleCodes } from "@/@types/users";
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper";
import { Button } from "@/components/shadcn/button";
import PrefixInput from "@/components/template/PrefixInput/PrefixInput";
import { Plus, Search, X } from "lucide-react";
import useTranslation from "@/utils/hooks/useTranslation";
import { DatePickerRange } from "@/components/shadcn/date-picker-range";
import { useMemo } from "react";
import { DataTableFacetedFilter } from "@/components/template/DataTable/DataTableFacetedFilter";

interface Props<TData> {
  onCreate: () => void;
  filterFields?: DataTableFilterField<TData>[];
  table: Table<TData>;
}

const AIGuidanceToolbarActions = ({
  onCreate,
  filterFields = [],
  table,
}: Props<AiGuidanceTable>) => {
  const { t } = useTranslation();
  const isFiltered = table.getState().columnFilters.length > 0;
  const { searchableColumns, filterableColumns } = useMemo(() => {
    return {
      searchableColumns: filterFields.filter((field) => !field.options),
      filterableColumns: filterFields.filter((field) => field.options),
    };
  }, [filterFields]);
  return (
    <div className="flex items-center gap-2 text-sm">
      {searchableColumns.length > 0 &&
        searchableColumns.map(
          (column) =>
            table.getColumn(column.id ? String(column.id) : "") && (
              <PrefixInput
                key={column.id}
                className="w-[300px]"
                prefixIcon={<Search size={16} />}
                placeholder={t("aiGuidance.searchPlaceholder")}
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
      <DatePickerRange placeholder={t("common.datePickerRangePlaceholder")} />
      <RequiredPermissionsWrapper
        permissions={PermissionCode.AI_GUIDANCE_CONFIG}
        roleCodes={[RoleCodes.Admin, RoleCodes.SUPER_ADMIN, RoleCodes.SV, RoleCodes.Head]}
      >
        <Button variant="primary" onClick={onCreate}>
          <Plus size={16} /> {t("aiGuidance.addNew")}
        </Button>
      </RequiredPermissionsWrapper>
    </div>
  );
};

export default AIGuidanceToolbarActions;
