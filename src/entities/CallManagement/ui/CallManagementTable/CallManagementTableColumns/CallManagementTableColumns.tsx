import { Link } from "react-router-dom";
import { type ColumnDef } from "@tanstack/react-table";
import { cn } from "@/lib/utils";

import { TbMessageCircleFilled } from "react-icons/tb";
import { LuChevronRight } from "react-icons/lu";

import { formatMilliSeconds } from "@/utils/formatTime";
import { DataTableColumnHeader } from "@/components/template/DataTable/DataTableColumnHeader";
import CustomerEmotionCell from "./CustomerEmotionCell";
import DurationCell from "./DurationCell";
import DirectionCell from "./DirectionCell";
import { CALL_TYPE } from "@/entities/CallHistory/types";

interface GetColumnsProps {
  headersLocales: {
    time: string;
    ucid: string;
    agentName: string;
    group: string;
    direction: string;
    duration: string;
    phoneNumber: string;
    customerEmotion: string;
    emotionalTrends: string;
    message: string;
    action: string;
  };
}

export function getColumns({
  headersLocales,
}: GetColumnsProps): ColumnDef<any>[] {
  return [
    {
      accessorKey: "time",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.time}
          className="text-dark-text-primary text-[13px] w-40"
        />
      ),
      cell: ({ row }) => (
        <div className="">
          <span className="text-sm">
            {formatMilliSeconds(row.original.time)}
          </span>
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "ucid",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.ucid}
          className="text-dark-text-primary text-[13px] w-32"
        />
      ),
      cell: ({ row }) => (
        <div className="">
          <span className="text-sm">{row.original.ucid}</span>
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "agent name",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.agentName}
          className="text-dark-text-primary text-[13px] w-32"
        />
      ),
      cell: ({ row }) => (
        <div className="">
          <span className="text-sm text-dark-text-primary">
            {row.original.agentName}
          </span>
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "group",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.group}
          className="text-dark-text-primary text-[13px] w-32"
        />
      ),
      cell: ({ row }) => (
        <div className="">
          <span className="text-sm">{row.original.group}</span>
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "direction",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.direction}
          className="text-dark-text-primary text-[13px] w-28"
        />
      ),
      cell: ({ row }) => <DirectionCell direction={row.original.direction || CALL_TYPE.CALLIN} />,
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "duration",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.duration}
          className="text-dark-text-primary text-[13px] w-[70px]"
        />
      ),
      cell: ({ row }) => (
        // <div className="">
        //   <span className="text-sm text-blue-primary font-medium">
        //     {convertSecondToMinutes(row.original.duration)}
        //   </span>
        // </div>
        <div className="text-blue-primary text-sm font-medium">
          <DurationCell startTime={row.original.duration} />
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "phone number",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.phoneNumber}
          className="text-dark-text-primary text-[13px] w-32"
        />
      ),
      cell: ({ row }) => (
        <div className="">
          <span className="text-sm">{row.original.phoneNumber}</span>
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "customer emotion",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.customerEmotion}
          className="text-dark-text-primary text-[13px] w-36"
        />
      ),
      cell: ({ row }) => (
        <div className="">
          <span className="text-sm">
            <CustomerEmotionCell data={row.original.customerEmotion} />
          </span>
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "emotional trends",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.emotionalTrends}
          className="text-dark-text-primary text-[13px] w-36"
        />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-2">
            <span className="text-sm">
              {row.original.emotionalTrends}
            </span>
          </div>
        );
      },
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "message",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.message}
          className="text-black text-center text-[13px] w-20"
        />
      ),
      cell: function Cell() {
        return (
          <div className="flex items-center justify-center gap-2 w-20">
            <button
              className={cn("rounded-full w-10 h-10 bg-[#F4F4F5] center")}
              onClick={() => {
                return;
              }}
            >
              <TbMessageCircleFilled className="w-5 h-5 text-black" />
            </button>
          </div>
        );
      },
      size: 100,
      enableSorting: false,
      enableHiding: false,
      enablePinning: true,
    },
    {
      accessorKey: "action",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.action}
          className=" text-black text-[13px] w-20"
        />
      ),
      cell: function Cell({ row }) {
        return (
          <div className="w-20">
            <Link
              to={{
                pathname: "/auth/genesis/callback",
                search: `?callid=${row.original.ucid}`,
              }}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2"
            >
              <span className="text-blue-primary">Chi tiết</span>{" "}
              <LuChevronRight className="w-4 h-4" />
            </Link>
          </div>
        );
      },
      size: 80,
      enableSorting: false,
      enableHiding: false,
      enablePinning: true,
    },
  ];
}
