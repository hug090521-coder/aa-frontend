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
import type { Topic } from "../types"
import type { DataTableRowAction } from "@/@types/data-table"
import { PriorityBadge } from "./components/PriorityBadge"
import { FaEdit, FaEye } from "react-icons/fa";
import { Checkbox } from "@/components/shadcn/checkbox"
import { formatDate } from "@/lib/utils"
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper"
import { PermissionCode } from "@/@types/users"

interface GetColumnsProps {
    setRowAction: React.Dispatch<
        React.SetStateAction<DataTableRowAction<Topic> | null>
    >,
    headersLocales: {
        id: string,
        tag: string,
        type: string,
        title: string,
        createdAt: string,
        priority: string,
        actions: string,
        btnView: string,
        btnEdit: string,
        btnDelete: string,
    }
}

export function getColumns({
    setRowAction,
    headersLocales,
}: GetColumnsProps): ColumnDef<Topic>[] {
    return [
        {
            id: "select",
            header: ({ table }) => (
                <RequiredPermissionsWrapper permissions={PermissionCode.EDIT_KNOWLEDGE_PRIORITY}>
                    <Checkbox
                        checked={
                            table.getIsAllPageRowsSelected() ||
                            (table.getIsSomePageRowsSelected() && "indeterminate")
                        }
                        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                        aria-label="Select all"
                        className="translate-y-0.5"
                    />
                </RequiredPermissionsWrapper>
            ),
            cell: ({ row }) => (
                <RequiredPermissionsWrapper permissions={PermissionCode.EDIT_KNOWLEDGE_PRIORITY}>
                    <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={(value) => row.toggleSelected(!!value)}
                        aria-label="Select row"
                        className="translate-y-0.5"
                    />
                </RequiredPermissionsWrapper>
            ),
            size: 30,
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "id",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.id}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => <div className="">
                <span className="text-sm">{row.getValue("id")}</span>
            </div>,
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "tag",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.tag}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex space-x-2">
                        {row.original.tag}
                        {/* {row.original.tag && <TagBadge tag={row.original.tag} />} */}
                    </div>
                )
            },
            enableHiding: false,
        },
        {
            accessorKey: "type",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.type}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex space-x-2">
                        {formatTopicType(row.original.type)}
                    </div>
                )
            },
            enableHiding: false,
        },
        {
            accessorKey: "title",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.title} className="font-medium text-gray-500 dark:text-gray-400 text-xs"/>
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex w-52 items-center">
                        {row.original.title}
                    </div>
                )
            },
            filterFn: (row, id, value) => {
                return Array.isArray(value) && value.includes(row.getValue(id))
            },
            enableHiding: false,
        },
        {
            accessorKey: "createdAt",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.createdAt} className="font-medium text-gray-500 dark:text-gray-400 text-xs"/>
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center text-nowrap">
                        {formatDate(new Date(row.original.createdAt))}
                    </div>
                )
            },
            filterFn: (row, id, value) => {
                return Array.isArray(value) && value.includes(row.getValue(id))
            },
            enableHiding: false,
        },
        {
            accessorKey: "priority",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.priority} className="font-medium text-gray-500 dark:text-gray-400 text-xs"/>
            ),
            cell: ({ row }) => (
                <PriorityBadge priority={row.original.priority} />
            ),
            enableHiding: false,
        },
        {
            id: "actions",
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
                            <DropdownMenuItem
                                onSelect={() => setRowAction({ row, type: "view" })}
                            >
                                <FaEye />
                                {headersLocales.btnView}
                            </DropdownMenuItem>
                            <RequiredPermissionsWrapper 
                                permissions={PermissionCode.EDIT_KNOWLEDGE_PRIORITY}
                            >
                                <DropdownMenuItem
                                    onSelect={() => setRowAction({ row, type: "edit" })}
                                >
                                    <FaEdit />
                                    {headersLocales.btnEdit}
                                </DropdownMenuItem>
                            </RequiredPermissionsWrapper>
                            {/* <DropdownMenuItem
                                onSelect={() => setRowAction({ row, type: "delete" })}
                                className="text-red-500 hover:!text-red-600"
                            >
                                <RiDeleteBinLine />
                                {headersLocales.btnDelete}
                            </DropdownMenuItem> */}
                        </DropdownMenuContent>
                    </DropdownMenu>
                )
            },
            size: 40,
        },
    ]
}


const formatTopicType = (type: string) => {
    switch (type) {
        case 'faq':
            return 'FAQ';
        case 'document':
            return 'Document';
        default:
            return type;
    }
};