import * as React from "react"

import { type ColumnDef } from "@tanstack/react-table"

import { DataTableColumnHeader } from "@/components/template/DataTable/DataTableColumnHeader"
import { type AIChecklist, } from "../types"
import type { DataTableRowAction } from "@/@types/data-table"
import dayjs from "dayjs"
import { ToggleAction } from "@/components/template/Toggle/ToggleAction"
import { Button } from "@/components/shadcn/button"
import { AiOutlineDelete } from "react-icons/ai"
import { FiEdit3 } from "react-icons/fi"
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper"
import { PermissionCode } from "@/@types/users"


interface GetColumnsProps {
    setRowAction: React.Dispatch<
        React.SetStateAction<DataTableRowAction<AIChecklist> | null>
    >,
    headersLocales: {
        name: string,
        createdAt: string,
        updatedAt: string,
        active: string,
        action: string,
    }
}

export function getColumns({
    setRowAction,
    headersLocales,
}: GetColumnsProps): ColumnDef<AIChecklist>[] {

    return [
        {
            accessorKey: "name",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.name}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => <div className="w-64">
                <span className="text-black">{row.getValue("name")}</span>
            </div>,
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "direction",
            header: () => (
                <></>
            ),
            cell: () => (
                <></>
            ),
            size: 0,
        },
        {
            accessorKey: "createdAt",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.createdAt}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs "
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center text-gray-500 ">
                        {dayjs(row.original.createdAt).format('YYYY/MM/DD HH:mm')}
                    </div>
                )
            },
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "updatedAt",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.updatedAt}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs "
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex items-center text-gray-500 ">
                        {dayjs(row.original.updatedAt).format('YYYY/MM/DD HH:mm')}
                    </div>
                )
            },
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "active",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.active}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => (
                <RequiredPermissionsWrapper permissions={PermissionCode.AI_CHECKLIST_CONFIG}>
                    <ToggleAction
                        disabled={false}
                        active={row.original.active}
                        onChange={() => setRowAction({ row, type: "active" })}
                    />
                </RequiredPermissionsWrapper>
            ),
            // size: 40,
            enableSorting: false,
            enableHiding: false,
        },
        {
            id: "action",
            accessorKey: "action",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.action}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs text-nowrap"
                />
            ),
            cell: function Cell({ row }) {
                return (
                    <div className="flex justify-center items-center gap-2 ">
                        <RequiredPermissionsWrapper permissions={PermissionCode.AI_CHECKLIST_CONFIG}>
                            <Button
                                variant={"outline"}
                                className="p-0!"
                                size={"icon"}
                                onClick={() => setRowAction({ row, type: "edit" })}
                            >
                                <FiEdit3 />
                            </Button>
                            <Button
                                variant={"outline"}
                                className=""
                                size={"icon"}
                                onClick={() => setRowAction({ row, type: "delete" })}
                            >
                                <AiOutlineDelete color={''} />
                            </Button>
                        </RequiredPermissionsWrapper>
                    </div>
                )
            },
            size: 20,
            enableSorting: false,
            enableHiding: false,
        },
    ]
}
