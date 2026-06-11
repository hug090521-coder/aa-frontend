import * as React from "react"

import { type ColumnDef } from "@tanstack/react-table"
import { Ellipsis } from "lucide-react"
import { Button } from "@/components/shadcn/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu"
import { DataTableColumnHeader } from "@/components/template/DataTable/DataTableColumnHeader"
import type { DataTableRowAction } from "@/@types/data-table"
import { FaEdit } from "react-icons/fa";
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper"
import { PermissionCode, type Role } from "@/@types/users"
import { Badge } from "@/components/ui"

interface GetColumnsProps {
    setRowAction: React.Dispatch<
        React.SetStateAction<DataTableRowAction<Role> | null>
    >,
    headersLocales: {
        name: string,
        permissions: string,
        actions: string,
        btnEdit: string,
        btnDelete: string,
    }
}

export function getColumns({
    setRowAction,
    headersLocales,
}: GetColumnsProps): ColumnDef<Role>[] {

    return [
        {
            accessorKey: "name",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.name}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => <div className="">
                <span className="text-black text-sm">{row.getValue("name")}</span>
            </div>,
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "permissions",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.permissions}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex flex-row flex-wrap w-full gap-1.5">
                        {row.original.permissions?.map((permission) =>
                            <Badge
                                className="border border-primary"
                                innerClass={"bg-white text-primary text-nowrap"}
                                content={permission === '*'
                                    ? "ALL"
                                    : permission?.toUpperCase()}
                            />
                        )}
                    </div>
                )
            },
            enableHiding: false,
            enableSorting: false,
        },
        {
            id: "actions",
            accessorKey: "actions",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.actions}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: function Cell({ row }) {
                return (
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
                            <RequiredPermissionsWrapper
                                permissions={PermissionCode.EDIT_ROLE_PERMISSION}
                            >
                                <DropdownMenuItem
                                    onSelect={() => setRowAction({ row, type: "edit" })}
                                >
                                    <FaEdit />
                                    {headersLocales.btnEdit}
                                </DropdownMenuItem>
                            </RequiredPermissionsWrapper>
                            {/* <RequiredPermissionsWrapper
                                permissions={PermissionCode.DELETE_USER_ROLE}
                            >
                                <DropdownMenuItem
                                    onSelect={() => setRowAction({ row, type: "delete" })}
                                    className="text-red-500 hover:!text-red-600"
                                >
                                    <RiDeleteBinLine />
                                    {headersLocales.btnDelete}
                                </DropdownMenuItem>
                            </RequiredPermissionsWrapper> */}
                        </DropdownMenuContent>
                    </DropdownMenu>
                )
            },
            size: 30,
            enableSorting: false,
            enableHiding: false,
        },
    ]
}
