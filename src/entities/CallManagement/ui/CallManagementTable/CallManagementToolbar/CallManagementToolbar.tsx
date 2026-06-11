import type { Table } from "@tanstack/react-table";
import React from "react";
import type { DataTableFilterField } from "@/@types/data-table";
import { DataTableViewOptions } from "@/components/template/DataTable/DataTableViewOptions";

interface CallManagementTableToolbarProps<TData>
  extends React.HTMLAttributes<HTMLDivElement> {
  table: Table<TData>;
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
  filterFields?: DataTableFilterField<TData>[];
  showTableViewOptions?: boolean;
}

export function CallManagementToolbar<TData>({
  table,
  filterFields = [],
  children,
  className,
  showTableViewOptions = false,
  ...props
}: CallManagementTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0;

  // Memoize computation of searchableColumns and filterableColumns
  const { searchableColumns, filterableColumns } = React.useMemo(() => {
    return {
      searchableColumns: filterFields.filter((field) => !field.options),
      filterableColumns: filterFields.filter((field) => field.options),
    };
  }, [filterFields]);

  return (
    <div className="flex items-center justify-between w-full" {...props}>
      <div className="">{children}</div>
      {/* <DatePickerRange /> */}
      {showTableViewOptions && <DataTableViewOptions table={table} />}
    </div>
  );
}
