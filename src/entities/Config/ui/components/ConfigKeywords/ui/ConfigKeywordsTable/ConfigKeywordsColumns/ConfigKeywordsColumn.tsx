import { DataTableColumnHeader } from "@/components/template/DataTable/DataTableColumnHeader";
import { type ColumnDef } from "@tanstack/react-table";
import ColumnAction from "./ColumnAction";
import type { DataTableRowAction } from "@/@types/data-table";
import truncate from "lodash/truncate";
import { formatMilliSeconds } from "@/utils/formatTime";
import { Checkbox } from "@/components/shadcn/checkbox";
import type { TFunctionNonStrict } from "i18next";

type Props = {
  setRowAction: React.Dispatch<
    React.SetStateAction<DataTableRowAction<AlertKeyword> | null>
  >;
  headersLocales: {
    text: string;
    color: string;
    speaker: string;
    triggerThreshold: string;
    createdAt: string;
    updatedAt: string;
    action: string;
  };
  t: TFunctionNonStrict<"translation", undefined>
};

export function getConfigKeywordsColumns({
  setRowAction,
  headersLocales,
  t
}: Props): ColumnDef<AlertKeyword>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <div className="w-8 flex items-center">
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="translate-y-0.5"
          />
        </div>
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-0.5"
        />
      ),
      size: 30,
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "text",
      header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={headersLocales.text}
            className="font-medium text-gray-500 dark:text-gray-400 text-xs"
          />
      ),
      cell: ({ row }) => (
        <div className="w-48">
          <span className="text-sm">
            {truncate(row.original.text, {
              length: 30,
              omission: "...",
            })}
          </span>
        </div>
      ),
      enableSorting: true,
      enableHiding: false,
    },
    {
      accessorKey: "color",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.color}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs w-16"
        />
      ),
      cell: ({ row }) => (
        <div
          className="size-5 rounded-full"
          style={{ backgroundColor: row.original.color }}
        ></div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "speaker",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.speaker}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs w-24"
        />
      ),
      cell: ({ row }) => (
        <div className="">
          <span className="text-sm">{t(`keywordsTab.type.${row.original.speaker}`)}</span>
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "triggerThreshold",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.triggerThreshold}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs"
        />
      ),
      cell: ({ row }) => (
        <div className="">
          <span className="text-sm">{row.original.triggerThreshold}</span>
        </div>
      ),
      enableSorting: true,
      enableHiding: false,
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
        <div className="w-40">
          <span className="text-sm">
            {formatMilliSeconds(row.original.createdAt)}
          </span>
        </div>
      ),
      enableSorting: true,
      enableHiding: false,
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
        <div className="w-40">
          <span className="text-sm">
            {formatMilliSeconds(row.original.updatedAt)}
          </span>
        </div>
      ),
      enableSorting: true,
      enableHiding: false,
    },
    {
      accessorKey: "action",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.action}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs w-40"
        />
      ),
      cell: ({ row }) => (
        <ColumnAction
          onSelect={(type: "edit" | "delete") => setRowAction({ row, type })}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
  ];
}

export default getConfigKeywordsColumns;
