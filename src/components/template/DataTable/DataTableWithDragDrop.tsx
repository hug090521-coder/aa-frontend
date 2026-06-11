import * as React from "react";
import { flexRender, type Table as TanstackTable } from "@tanstack/react-table";
import { getCommonPinningStyles } from "@/lib/data-table";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/table";
import { DataTablePagination } from "./DataTablePagination";
import { useTranslation } from "react-i18next";
import Loading from "@/components/shared/Loading";
import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import { MdDragIndicator } from "react-icons/md";

interface DataTableWithCollapsibleProps<TData> {
  /**
   * The table instance returned from useDataTable hook with pagination, sorting, filtering, etc.
   * @type TanstackTable<TData>
   */
  table: TanstackTable<TData>;

  /**
   * The floating bar to render at the bottom of the table on row selection.
   * @default null
   * @type React.ReactNode | null
   * @example floatingBar={<TasksTableFloatingBar table={table} />}
   */
  floatingBar?: React.ReactNode | null;

  /**
   * The loading.
   * @default null
   * @type boolean | null
   * @example loading={true}
   */
  loading?: boolean;

  pageSizeOptions?: number[];

  onDragEnd: (result: DropResult) => void;

  /**
   * Additional props for the container div.
   */
  className?: string;
  children?: React.ReactNode;
  disabledDrag?: boolean;
}

export function DataTableWithDragDrop<TData>({
  table,
  floatingBar = null,
  children,
  className,
  loading,
  pageSizeOptions,
  onDragEnd,
  disabledDrag = false,
  ...props
}: DataTableWithCollapsibleProps<TData>) {
  const { t } = useTranslation();

  return (
    <DragDropContext onDragEnd={(result) => onDragEnd(result)}>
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
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            {loading ? (
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={table.getHeaderGroups()[0].headers.length}
                    className="h-24 text-center"
                  >
                    <div className="flex flex-auto flex-col h-[400px]">
                      <Loading loading={true} />
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <Droppable
                droppableId="DROPPABLE_ID"
                // type="COLUMN"
                direction="vertical"
              >
                {(provided) => (
                  <TableBody
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="text-black text-sm"
                  >
                    {table.getRowModel().rows?.length ? (
                      table.getRowModel().rows.map((row, index) => {
                        const firstCell = row.getVisibleCells()[0];
                        return (
                          <Draggable
                            key={row.id}
                            draggableId={row.id}
                            index={index}
                          >
                            {(dragProvided) => (
                              <TableRow
                                key={row.id}
                                ref={dragProvided.innerRef}
                                {...dragProvided.draggableProps}
                              >
                                <TableCell
                                  key={firstCell.id}
                                  style={{
                                    ...getCommonPinningStyles({
                                      column: firstCell.column,
                                    }),
                                  }}
                                  {...dragProvided.dragHandleProps}
                                >
                                  <div className="flex items-center gap-2">
                                    <MdDragIndicator />
                                    {flexRender(
                                      firstCell.column.columnDef.cell,
                                      firstCell.getContext()
                                    )}
                                  </div>
                                </TableCell>
                                {row
                                  .getVisibleCells()
                                  .filter((_, index) => index !== 0)
                                  .map((cell) => (
                                    <TableCell
                                      key={cell.id}
                                      style={{
                                        ...getCommonPinningStyles({
                                          column: cell.column,
                                        }),
                                      }}
                                    >
                                      {flexRender(
                                        cell.column.columnDef.cell,
                                        cell.getContext()
                                      )}
                                    </TableCell>
                                  ))}
                              </TableRow>
                            )}
                          </Draggable>
                        );
                      })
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
                    {provided.placeholder}
                  </TableBody>
                )}
              </Droppable>
            )}
          </Table>
        </div>
        <div className="flex flex-col gap-2.5">
          <DataTablePagination
            table={table}
            pageSizeOptions={pageSizeOptions}
          />
          {table.getFilteredSelectedRowModel().rows.length > 0 && floatingBar}
        </div>
      </div>
    </DragDropContext>
  );
}
