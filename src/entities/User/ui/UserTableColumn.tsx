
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
import { PermissionCode, type User } from "@/@types/users"
import { Badge } from "@/components/ui"
import { userStatusColors } from "../lib/consts"

interface GetColumnsProps {
    setRowAction: React.Dispatch<
        React.SetStateAction<DataTableRowAction<User> | null>
    >,
    headersLocales: {
        fullname: string,
        username: string,
        role: string,
        status: string,
        email: string,
        refId: string,
        group: string,
        actions: string,
        btnEdit: string,
        btnDelete: string,
    }
}

export function getColumns({
    setRowAction,
    headersLocales,
}: GetColumnsProps): ColumnDef<User>[] {

    return [
        {
            accessorKey: "firstName",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.fullname}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                const { firstName, lastName } = row.original;
                return (
                    <div className="w-40">
                        <span className="text-sm">{firstName} {lastName}</span>
                    </div>
                )
            },
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "email",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.email}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return <span className=" text-sm">
                    {row.original.email}
                </span>;
            },
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "roles",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.role}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex flex-row flex-wrap w-full gap-1.5">
                        {row.original.roles?.map((role) =>
                            <Badge
                                className="border border-primary"
                                innerClass={"bg-white text-primary text-nowrap"}
                                content={role.name}
                            />
                        )}
                    </div>
                )
            },
            enableHiding: false,
            enableSorting: false,
        },
        {
            accessorKey: "groups",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.group}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex flex-row flex-wrap w-full gap-1.5">
                        {row.original.groups?.map((group) =>
                            <Badge
                                innerClass={"bg-primary text-white text-nowrap"}
                                content={group.name}
                            />
                        )}
                    </div>
                )
            },
            enableHiding: false,
            enableSorting: false,
        },
        {
            accessorKey: "status",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.status}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                const status = row.original.status;
                return <Badge
                    innerClass={userStatusColors[status] || "bg-gray-50 text-gray-500"}
                    content={status}
                />;
            },
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "refId",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.refId}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return <span className=" text-sm text-nowrap">
                    {row.original.refId}
                </span>;
            },
            enableSorting: false,
            enableHiding: false,
        },
        {
            id: "actions",
            accessorKey: "actions",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.actions}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs w-14"
                />
            ),
            cell: function Cell({ row }) {
                return (
                    <RequiredPermissionsWrapper
                        permissions={PermissionCode.EDIT_USER_TEAM}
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
                                {/* <RequiredPermissionsWrapper
                                    permissions={PermissionCode.DELETE_USER}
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
                    </RequiredPermissionsWrapper>
                )
            },
            size: 30,
            enableSorting: false,
            enableHiding: false,
        },
    ]
}
