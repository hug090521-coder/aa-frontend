import * as React from "react"

import { flexRender, type Row, type Table as TanstackTable } from "@tanstack/react-table"

import { getCommonPinningStyles } from "@/lib/data-table"
import { cn } from "@/lib/utils"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/table-custom"
import { DataTablePagination } from "./DataTablePagination"
import { useTranslation } from "react-i18next"
import Loading from "@/components/shared/Loading"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/shadcn/collapsible";
import { FaCaretDown, FaCaretRight } from "react-icons/fa";



interface DataTableWithCollapsibleProps<TData> extends React.HTMLAttributes<HTMLDivElement> {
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
   * The renderCollapsibleContent
   */
  renderCollapsibleContent: (props: { row: Row<TData> }) => JSX.Element;
}

export function DataTableWithCollapsible<TData>({
  table,
  floatingBar = null,
  children,
  className,
  loading,
  renderCollapsibleContent,
  ...props
}: DataTableWithCollapsibleProps<TData>) {
  const { t } = useTranslation();

  return (
    <div
      className={cn("w-full space-y-2.5 overflow-auto", className)}
      {...props}
    >
      {children}
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader className="bg-gray-100">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-0">
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      style={{
                        ...getCommonPinningStyles({ column: header.column }),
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
            : <TableBody className="text-black text-sm">
              {
                table.getRowModel().rows?.length ?
                  (table.getRowModel().rows.map((row) => {
                    const firstCell = row.getVisibleCells()[0];
                    return (
                      <Collapsible key={row.id} asChild>
                        <>
                          <TableRow
                            key={row.id}
                          >
                            <TableCell
                              key={firstCell.id}
                              style={{
                                ...getCommonPinningStyles({ column: firstCell.column }),
                              }}
                            >
                              <CollapsibleTrigger asChild>
                                <div className="flex gap-2 cursor-pointer items-center data-[state=open]:collapsible-open-state data-[state=closed]:collapsible-closed-state">
                                  <FaCaretRight className="caret-right" />
                                  <FaCaretDown className="caret-down" />
                                  {flexRender(
                                    firstCell.column.columnDef.cell,
                                    firstCell.getContext()
                                  )}
                                </div>
                              </CollapsibleTrigger>
                            </TableCell>
                            {row.getVisibleCells().filter((_, index) => index !== 0).map((cell) => (
                              <TableCell
                                key={cell.id}
                                style={{
                                  ...getCommonPinningStyles({ column: cell.column }),
                                }}
                              >
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext()
                                )}
                              </TableCell>
                            ))}
                          </TableRow>
                          <CollapsibleContent
                            className="
                                overflow-hidden
                                data-[state=open]:animate-accordion-down
                                data-[state=closed]:animate-accordion-up
                              "
                            asChild
                          >
                            {/* <TableRow className="border-0">
                              <TableCell
                                colSpan={table.getAllColumns().length}
                              > */}
                                {renderCollapsibleContent({ row })}
                              {/* </TableCell>
                            </TableRow> */}
                          </CollapsibleContent>
                        </>
                      </Collapsible>
                    )
                  }))
                  : (<TableRow>
                    <TableCell
                      colSpan={table.getAllColumns().length}
                      className="h-24 text-center"
                    >
                      {t("common.noData")}
                    </TableCell>
                  </TableRow>)
              }
            </TableBody>
          }
        </Table>
      </div >
      <div className="flex flex-col gap-2.5">
        <DataTablePagination table={table} />
        {table.getFilteredSelectedRowModel().rows.length > 0 && floatingBar}
      </div>
    </div >
  )
}
