import * as React from "react"

import { type ColumnDef } from "@tanstack/react-table"
import { DataTableColumnHeader } from "@/components/template/DataTable/DataTableColumnHeader"
import type { Log } from "../types"
import type { DataTableRowAction } from "@/@types/data-table"
import dayjs from "dayjs"
import { Badge } from "@/components/ui"

interface GetColumnsProps {
    setRowAction: React.Dispatch<
        React.SetStateAction<DataTableRowAction<Log> | null>
    >,
    headersLocales: {
        createdAt: string,
        updater: string,
        role: string,
        type: string,
        action: string,
        description: string,
    }
}

export function getColumns({
    setRowAction,
    headersLocales,
}: GetColumnsProps): ColumnDef<Log>[] {


    return [
        {
            accessorKey: "createdAt",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.createdAt}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center">
                        {dayjs(row.original.createdAt).format('YYYY/MM/DD HH:mm:ss')}
                    </div>
                )
            },
            filterFn: (row, id, value) => {
                return Array.isArray(value) && value.includes(row.getValue(id))
            },
            enableHiding: false,
            enableSorting: true,
        },
        {
            accessorKey: "updater",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.updater} 
                className="font-medium text-gray-500 dark:text-gray-400 text-xs"/>
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center">
                        {row.original.user.username}
                    </div>
                )
            },
            enableHiding: false,
            enableSorting: false,
        },
        {
            accessorKey: "role",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.role} 
                className="font-medium text-gray-500 dark:text-gray-400 text-xs"/>
            ),
            cell: ({ row }) => {
                return <div className="flex flex-wrap gap-1">
                    {row.original.user.roles.map(role => (
                        <Badge
                            key={role.id}
                            className=" border border-primary"
                            innerClass={"bg-white text-primary text-nowrap"}
                            content={role.name}
                        />
                    ))}
                </div>
            },
            enableHiding: false,
            enableSorting: false,
        },
        {
            accessorKey: "type",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.type} 
                className="font-medium text-gray-500 dark:text-gray-400 text-xs"/>
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center">
                        {row.original.type}
                    </div>
                )
            },
            filterFn: (row, id, value) => {
                return Array.isArray(value) && value.includes(row.getValue(id))
            },
            enableHiding: false,
            enableSorting: false,
        },
        {
            accessorKey: "action",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.action} 
                className="font-medium text-gray-500 dark:text-gray-400 text-xs"/>
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center">
                        {row.original.action}
                    </div>
                )
            },
            filterFn: (row, id, value) => {
                return Array.isArray(value) && value.includes(row.getValue(id))
            },
            enableHiding: false,
            enableSorting: false,
        },
        {
            accessorKey: "description",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title={headersLocales.description} 
                className="font-medium text-gray-500 dark:text-gray-400 text-xs"/>
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center">
                        {row.original.description}
                    </div>
                )
            },
            filterFn: (row, id, value) => {
                return Array.isArray(value) && value.includes(row.getValue(id))
            },
            enableHiding: false,
            enableSorting: false,
        },
    ]
}
