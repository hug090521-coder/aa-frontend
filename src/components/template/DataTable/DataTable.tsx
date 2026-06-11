import * as React from "react"
import { flexRender, type Table as TanstackTable } from "@tanstack/react-table"

import { getCommonPinningStyles, getCellBorderStyles } from "@/lib/data-table"
import { cn } from "@/lib/utils"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/table"
import { DataTablePagination } from "./DataTablePagination"
import { useTranslation } from "react-i18next"
import Loading from "@/components/shared/Loading"
import { type StringKeyOf } from "@/@types/data-table"


interface DataTableProps<TData> extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * The table instance returned from useDataTable hook with pagination, sorting, filtering, etc.
   * @type TanstackTable<TData>
   */
  table: TanstackTable<TData>

  /**
   * The floating bar to render at the bottom of the table on row selection.
   * @default null
   * @type React.ReactNode | null
   * @example floatingBar={<TasksTableFloatingBar table={table} />}
   */
  floatingBar?: React.ReactNode | null

  /**
   * The loading.
   * @default null
   * @type boolean | null
   * @example loading={true}
   */
  loading?: boolean

  /**
   * The column ids to set border css.
   * @default []
   * @type string
   * @example ["id", "name"]
   */
  columnIds?: StringKeyOf<TData>[]
}

export function DataTable<TData>({
  table,
  floatingBar = null,
  children,
  className,
  loading,
  columnIds = [],
  ...props
}: DataTableProps<TData>) {
  const { t } = useTranslation();
  return (
    <div
      className={cn("w-full space-y-2 overflow-auto", className)}
      {...props}
    >
      {children}
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader className="bg-gray-100">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      style={{
                        ...getCommonPinningStyles({ column: header.column, withBorder: true, isHeader: true }),
                      }}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          {loading ?
            (<TableBody>
              <TableRow>
                <TableCell colSpan={table.getHeaderGroups()[0].headers.length} className="h-24 text-center">
                  <div className="flex flex-auto flex-col h-[400px]">
                    <Loading loading={true} />
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>)
            : <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        style={{
                          ...getCommonPinningStyles({ column: cell.column, withBorder: true }),
                          ...getCellBorderStyles({ column: cell.column, columnIds: columnIds })
                        }}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={table.getAllColumns().length}
                    className="h-24 text-center"
                  >
                    {t("common.noData")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          }
        </Table>
      </div>
      <div className="flex flex-col gap-2.5">
        <DataTablePagination table={table} />
        {/* {table.getFilteredSelectedRowModel().rows.length > 0 && floatingBar} */}
        {Object.keys(table.getState().rowSelection).length > 0 && floatingBar}
      </div>
    </div>
  )
}
