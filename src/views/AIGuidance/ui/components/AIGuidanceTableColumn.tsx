import * as React from "react";

import { type ColumnDef } from "@tanstack/react-table";
import { Ellipsis } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { DataTableColumnHeader } from "@/components/template/DataTable/DataTableColumnHeader";
import type { DataTableRowAction } from "@/@types/data-table";
import dayjs from "dayjs";
import { FaEdit, FaRegCopy } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper";
import { PermissionCode, RoleCodes } from "@/@types/users";
import { Switch } from "@/components/shadcn/switch";

interface GetColumnsProps {
  setRowAction: React.Dispatch<
    React.SetStateAction<DataTableRowAction<AiGuidanceTable> | null>
  >;
  headersLocales: {
    name: string;
    groupName: string;
    tagQuantity: string;
    createdAt: string;
    updatedAt: string;
    active: string;
    actions: string;
    btnEdit: string;
    btnDuplicate: string;
    btnDelete: string;
  };
}

export function getColumns({
  setRowAction,
  headersLocales,
}: GetColumnsProps): ColumnDef<AiGuidanceTable>[] {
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
      accessorKey: "groupName",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.groupName}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs"
        />
      ),
      cell: ({ row }) => (
        <div>
          <span>{row.getValue("groupName")}</span>
        </div>
      ),
      enableHiding: false,
      enableSorting: false,
    },
    {
      accessorKey: "tagQuantity",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.tagQuantity}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs"
        />
      ),
      cell: ({ row }) => {
        return (
          <div>
            <span>{row.getValue("tagQuantity")}</span>
          </div>
        );
      },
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
      cell: ({ row }) => {
        return (
          <div className="text-[#71717A]">
            {dayjs(row.original.createdAt).format("YYYY/MM/DD HH:mm")}
          </div>
        );
      },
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
      cell: ({ row }) => {
        return (
          <div className="text-[#71717A]">
            {dayjs(row.original.updatedAt).format("YYYY/MM/DD HH:mm")}
          </div>
        );
      },
      enableHiding: false,
      enableSorting: false,
    },
    {
      accessorKey: "active",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.active}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs"
        />
      ),
      cell: ({ row }) => (
        <RequiredPermissionsWrapper
          permissions={PermissionCode.AI_GUIDANCE_CONFIG}
          roleCodes={[
            RoleCodes.Admin,
            RoleCodes.SUPER_ADMIN,
            RoleCodes.SV,
            RoleCodes.Head,
          ]}
        >
          <Switch
            checked={row.original.active}
            onCheckedChange={() => setRowAction({ row, type: "active" })}
          />
        </RequiredPermissionsWrapper>
      ),
      enableHiding: false,
      enableSorting: false,
    },
    {
      accessorKey: "actions",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.actions}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs w-20"
        />
      ),
      cell: function Cell({ row }) {
        return (
          <RequiredPermissionsWrapper
            permissions={PermissionCode.AI_GUIDANCE_CONFIG}
            roleCodes={[
              RoleCodes.Admin,
              RoleCodes.SUPER_ADMIN,
              RoleCodes.SV,
              RoleCodes.Head,
            ]}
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
                  onSelect={() => setRowAction({ row, type: "duplicate" })}
                >
                  <FaRegCopy />
                  {headersLocales.btnDuplicate}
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
      size: 40,
      enableHiding: false,
      enableSorting: false,
    },
  ];
}
