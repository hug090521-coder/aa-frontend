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
import type { Notification } from "../types"
import type { DataTableRowAction } from "@/@types/data-table"
import dayjs from "dayjs"
import AvatarGroup from "@/components/shadcn/avatar-group"
import { FaEdit } from "react-icons/fa"
import { RiDeleteBinLine } from "react-icons/ri"
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper"
import { PermissionCode, RoleCodes } from "@/@types/users"


interface GetColumnsProps {
    setRowAction: React.Dispatch<
        React.SetStateAction<DataTableRowAction<Notification> | null>
    >,
    headersLocales: {
        stt: string,
        title: string,
        message: string,
        recipient: string,
        createdAt: string,
        updatedAt: string,
        actions: string,
        btnEdit: string,
        btnDelete: string,
    }
}

export function getColumns({
    setRowAction,
    headersLocales,
}: GetColumnsProps): ColumnDef<Notification>[] {


    return [
        {
            accessorKey: "stt",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.stt}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => <div>
                <span className="text-sm">{row.original.stt}</span>
            </div>,
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "title",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.title}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="w-52 flex space-x-2 break-all">
                        {row.original.title}
                    </div>
                )
            },
            enableHiding: false,
        },
        {
            accessorKey: "message",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.message} className="font-medium text-gray-500 dark:text-gray-400 text-xs"/>
            ),
            cell: ({ row }) => {
                return (
                    <div className="w-64 flex items-center break-all">
                        {row.original.message}
                    </div>
                )
            },
            filterFn: (row, id, value) => {
                return Array.isArray(value) && value.includes(row.getValue(id))
            },
            enableHiding: false,
        },
        {
            accessorKey: "recipient",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.recipient}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return <div className="w-28">
                    <AvatarGroup
                        avatarData={row.original.recipient
                            .map(recipient => ({
                                avatarUrl: recipient.avatarUrl || '',
                                fallbackName: recipient.email,
                            }))}
                        limit={5}
                    />
                </div>
            },
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "createdAt",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.createdAt} className="font-medium text-gray-500 dark:text-gray-400 text-xs"/>
            ),
            cell: ({ row }) => {
                return (
                    <div className="w-32 flex items-center">
                        {dayjs(row.original.createdAt).format('YYYY/MM/DD HH:mm')}
                    </div>
                )
            },
            filterFn: (row, id, value) => {
                return Array.isArray(value) && value.includes(row.getValue(id))
            },
            enableHiding: false,
        },
        {
            accessorKey: "updatedAt",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.updatedAt} className="font-medium text-gray-500 dark:text-gray-400 text-xs"/>
            ),
            cell: ({ row }) => {
                return (
                    <div className="w-32 flex items-center">
                        {dayjs(row.original.updatedAt).format('YYYY/MM/DD HH:mm')}
                    </div>
                )
            },
            filterFn: (row, id, value) => {
                return Array.isArray(value) && value.includes(row.getValue(id))
            },
            enableHiding: false,
        },
        {
            id: "actions",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.actions} className="font-medium text-gray-500 dark:text-gray-400 text-xs text-nowrap"/>
            ),
            cell: function Cell({ row }) {
                return (
                    <RequiredPermissionsWrapper 
                        permissions={PermissionCode.NOTIFICATION_CONFIG} 
                        roleCodes={[RoleCodes.Admin, RoleCodes.SUPER_ADMIN, RoleCodes.SV, RoleCodes.Head]}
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
                )
            },
            size: 40,
        },
    ]
}
