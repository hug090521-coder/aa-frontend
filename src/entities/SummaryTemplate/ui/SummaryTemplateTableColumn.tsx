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
import { type SummaryTemplate } from "../types"
import type { DataTableRowAction } from "@/@types/data-table"
import { FaEdit } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";
import { FaRegCopy } from "react-icons/fa";
import { ToggleActiveSummaryTemplate } from "./components/ToggleActiveSummaryTemplate"
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper"
import { PermissionCode } from "@/@types/users"
import { SummaryTemplateType } from "./components/SummaryTemplateType"
import { Switch } from "@/components/shadcn/switch"
import { formatDatetimeAndHour } from "@/lib/utils"

interface GetColumnsProps {
    setRowAction: React.Dispatch<
        React.SetStateAction<DataTableRowAction<SummaryTemplate> | null>
    >,
    headersLocales: {
        name: string,
        type: string,
        nodeGroupName: string,
        node: string,
        createdAt: string,
        updatedAt: string,
        active: string,
        actions: string,
        isDefault: string,
        btnEdit: string,
        btnDuplicate: string,
        btnDelete: string,
    },
    canConfigSummaryTemplate: boolean
}

export function getColumns({
    setRowAction,
    headersLocales,
    canConfigSummaryTemplate,
}: GetColumnsProps): ColumnDef<SummaryTemplate>[] {

    return [
        {
            accessorKey: "name",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.name}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => <div className="w-56">
                <span className="">{row.getValue("name")}</span>
            </div>,
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "nodeGroupName",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.nodeGroupName}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => <div className="w-36">
                <span className="">
                    {row.original.nodeGroupName}
                </span>
            </div>,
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
                        <SummaryTemplateType type={row.original.type} />
                    </div>
                )
            },
            enableHiding: false,
        },
        {
            accessorKey: "node",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.node} className="font-medium text-gray-500 dark:text-gray-400 text-xs" />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center">
                        {row.original.nodes?.length}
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
                <DataTableColumnHeader column={column} title={headersLocales.createdAt} className="font-medium text-gray-500 dark:text-gray-400 text-xs" />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center text-gray-500 w-40">
                        {formatDatetimeAndHour(new Date(row.original.createdAt))}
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
                <DataTableColumnHeader column={column} title={headersLocales.updatedAt} className="font-medium text-gray-500 dark:text-gray-400 text-xs" />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center text-gray-500 w-40">
                        {formatDatetimeAndHour(new Date(row.original.updatedAt))}
                    </div>
                )
            },
            filterFn: (row, id, value) => {
                return Array.isArray(value) && value.includes(row.getValue(id))
            },
            enableHiding: false,
        },
        {
            accessorKey: "active",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.active} className="font-medium text-gray-500 dark:text-gray-400 text-xs" />
            ),
            cell: ({ row }) => (
                <ToggleActiveSummaryTemplate
                    type="active"
                    active={row.original.active}
                    onChange={() => setRowAction({ row, type: "active" })}
                    disabled={!canConfigSummaryTemplate}
                />
            ),
            enableHiding: false,
        },
        // {
        //     accessorKey: "isDefault",
        //     header: ({ column }) => (
        //         <DataTableColumnHeader column={column} title={headersLocales.isDefault} />
        //     ),
        //     cell: ({ row }) => {
        //         return (
        //             <Switch
        //                 checked={row.original.isDefault}
        //                 onCheckedChange={() => setRowAction({ row, type: "isDefault" })}
        //                 className="data-[state=checked]:!bg-primary"
        //                 disabled={!canConfigSummaryTemplate}
        //             />
        //         );
        //     },
        //     enableHiding: false,
        // },
        {
            id: "actions",
            accessorKey: "actions",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.actions}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs text-nowrap"
                />
            ),
            cell: function Cell({ row }) {
                return (
                    <RequiredPermissionsWrapper
                        permissions={PermissionCode.SUMMARY_TEMPLATE_CONFIG}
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
                )
            },
            size: 40,
            enableSorting: false,
            enableHiding: false,
        },
    ]
}
