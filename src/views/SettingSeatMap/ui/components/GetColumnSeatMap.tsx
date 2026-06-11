import type { DataTableRowAction } from "@/@types/data-table";
import { DataTableColumnHeader } from "@/components/template/DataTable/DataTableColumnHeader";
import type { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { Ellipsis } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { FaEdit } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper";
import { PermissionCode } from "@/@types/users";

interface GetColumnsProps {
  setRowAction: React.Dispatch<
    React.SetStateAction<DataTableRowAction<SeatMap> | null>
  >;
  headersLocales: {
    name: string;
    branch: string;
    createdAt: string;
    updatedAt: string;
    actions: string;
    btnEdit: string;
    btnDelete: string;
  };
}

const GetColumnSeatMap = ({
  setRowAction,
  headersLocales,
}: GetColumnsProps): ColumnDef<SeatMap>[] => {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.name}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs"
        />
      ),
      cell: ({ row }) => (
        <div>
          <span>{row.getValue("name")}</span>
        </div>
      ),
      enableHiding: false,
      enableSorting: false,
    },
    {
      accessorKey: "branch",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.branch}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs"
        />
      ),
      cell: ({ row }) => (
        <div>
          <span>{row.getValue("branch")}</span>
        </div>
      ),
      enableHiding: false,
      enableSorting: false,
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.createdAt}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs"
        />
      ),
      cell: ({ row }) => (
        <div className="text-[#71717A]">
          {dayjs(row.original.createdAt).format("YYYY/MM/DD HH:mm")}
        </div>
      ),
      enableHiding: false,
      enableSorting: false,
    },
    {
      accessorKey: "updatedAt",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.updatedAt}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs"
        />
      ),
      cell: ({ row }) => (
        <div className="text-[#71717A]">
          {dayjs(row.original.updatedAt).format("YYYY/MM/DD HH:mm")}
        </div>
      ),
      enableHiding: false,
      enableSorting: false,
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.actions}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs text-nowrap"
        />
      ),
      cell: ({ row }) => {
        return (
          <RequiredPermissionsWrapper
            permissions={PermissionCode.LAYOUT_CONFIG}
          >
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  aria-label="Open menu"
                  variant="ghost"
                  className="flex size-8 p-0 data-[state=open]:bg-muted"
                >
                  <Ellipsis className="size-4" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem
                  onSelect={() => setRowAction({ row, type: "edit" })}
                >
                  <FaEdit />
                  {headersLocales.btnEdit}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => setRowAction({ row, type: "delete" })}
                  className="text-red-500 hover:!text-red-600"
                >
                  <RiDeleteBinLine />
                  {headersLocales.btnDelete}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </RequiredPermissionsWrapper>
        );
      },
      size: 10,
      enableHiding: false,
      enableSorting: false,
    },
  ];
};

export default GetColumnSeatMap;
