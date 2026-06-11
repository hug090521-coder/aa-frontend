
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
import { RiDeleteBinLine } from "react-icons/ri";
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper"
import { PermissionCode, RoleCodes } from "@/@types/users"
import { Badge } from "@/components/ui"
import { ROLE_ON_GROUP, USER_GROUP_STATUS_COLOR, type UserGroup } from "../types/user-group"
import { t } from "i18next"
import { getFullname } from "../util/util"

interface GetColumnsProps {
    setRowAction: React.Dispatch<
        React.SetStateAction<DataTableRowAction<UserGroup> | null>
    >,
    headersLocales: {
        name: string,
        code: string,
        status: string,
        leader: string,
        member: string,
        actions: string,
        btnEdit: string,
        btnDelete: string,
    }
}

export function getColumns({
    setRowAction,
    headersLocales,
}: GetColumnsProps): ColumnDef<UserGroup>[] {

    return [
        {
            accessorKey: "name",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.name}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="min-w-32">
                        <span className="text-sm">{row.original.name}</span>
                    </div>
                )
            },
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "code",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.code}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return <div className="min-w-20">
                    <span className=" text-sm">
                        {row.original.code}
                    </span>
                </div>;
            },
            enableSorting: false,
            enableHiding: false,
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
                return <div>
                    <Badge
                        innerClass={USER_GROUP_STATUS_COLOR[status]}
                        content={t(`userGroup.statusCode.${status}`)}
                        badgeStyle={{ fontSize: 9, textTransform: 'uppercase', textWrap: 'nowrap' }}
                    />
                </div>;
            },
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "userOnGroup",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.leader}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex flex-row flex-wrap w-full gap-1.5">
                        {row.original.userOnGroup
                            .filter(userOnGroup => (userOnGroup.role === ROLE_ON_GROUP.LEADER) && userOnGroup.user.roles.some(role => [RoleCodes.Supervisor, RoleCodes.SV].includes(role.code)) && 
                                    userOnGroup.user.roles.every(role => ![RoleCodes.QA, RoleCodes.Head, RoleCodes.Admin, RoleCodes.SUPER_ADMIN].includes(role.code)))
                            .map((userOnGroup) => {
                                const { firstName, lastName, email } = userOnGroup.user;
                                return <Badge
                                    className="border border-primary"
                                    innerClass={"bg-white text-primary text-nowrap "}
                                    badgeStyle={{ fontSize: 10, padding: '1px 6px' }}
                                    content={getFullname(firstName, lastName, email)}
                                />
                            })}
                    </div>
                )
            },
            enableHiding: false,
            enableSorting: false,
        },
        {
            accessorKey: "userOnGroup",
            header: ({ column }) => (
                <DataTableColumnHeader column={column}
                    title={headersLocales.member}
                    className="font-medium text-gray-500 dark:text-gray-400 text-xs"
                />
            ),
            cell: ({ row }) => {
                return (
                    <div className="flex flex-row flex-wrap w-full gap-1.5">
                        {row.original.userOnGroup
                            .filter(userOnGroup => (userOnGroup.role === ROLE_ON_GROUP.MEMBER) && userOnGroup.user.roles.some(role => [RoleCodes.Agent, RoleCodes.CM].includes(role.code)) &&
                                    userOnGroup.user.roles.every(role => ![RoleCodes.QA, RoleCodes.Head, RoleCodes.Admin, RoleCodes.SUPER_ADMIN].includes(role.code)))
                            .map((userOnGroup) => {
                                const { firstName, lastName, email } = userOnGroup.user;
                                return <Badge
                                    className="border border-primary"
                                    innerClass={"bg-white text-primary text-nowrap "}
                                    content={getFullname(firstName, lastName, email)}
                                    badgeStyle={{ fontSize: 10, padding: '1px 6px' }}
                                />
                            })}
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
                    className=" font-medium text-gray-500 dark:text-gray-400 text-xs w-14"
                />
            ),
            cell: function Cell({ row }) {
                return (
                    <RequiredPermissionsWrapper
                        permissions={PermissionCode.EDIT_TEAM}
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
                                <RequiredPermissionsWrapper
                                    permissions={PermissionCode.DELETE_TEAM}
                                >
                                    <DropdownMenuItem
                                        onSelect={() => setRowAction({ row, type: "delete" })}
                                        className="text-red-500 hover:!text-red-600"
                                    >
                                        <RiDeleteBinLine />
                                        {headersLocales.btnDelete}
                                    </DropdownMenuItem>
                                </RequiredPermissionsWrapper>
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
