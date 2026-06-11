import * as React from "react";

import { type ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/template/DataTable/DataTableColumnHeader";
import type { DataTableRowAction } from "@/@types/data-table";
import { secondsToMmSs } from "@/lib/utils";
import { CallTypeView } from "./components/CallTypeView";
import { SentimentView } from "./components/SentimentView";
import { Link } from "react-router-dom";
import { FaAngleRight } from "react-icons/fa6";
import { SummaryView } from "./components/SummaryView";
import { navigationRoutes } from "@/configs/navigation.config/navigationRoutes";
import { formatMilliSeconds } from "@/utils/formatTime";
import { IoWarning } from "react-icons/io5";
import { TbAlertCircleFilled } from "react-icons/tb";
import type { AIChecklistOnCall } from "@/components/cm-working/ai-checklist/types";
import partition from "lodash/partition";
import { CALL_TYPE, type CallHistory } from "../types";
import _ from "lodash";
import { Badge } from "@/components/shadcn/badge";
import { Tooltip } from "@/components/ui";
import type { TFunctionNonStrict } from "i18next";

const handleRenderAiChecklist = (
  aiChecklistOnCall: AIChecklistOnCall[] | undefined
) => {
  if (!aiChecklistOnCall) return <></>;
  const [completed, uncompleted] = partition(
    aiChecklistOnCall,
    (checklist) => checklist.completed
  );
  return (
    <div className="flex gap-1">
      <div className="text-xs w-6 h-6 flex justify-center items-center border border-[#008C3F4D] rounded-sm text-[#008C3F]">
        {completed.length}
      </div>
      <div className="text-xs w-6 h-6 flex justify-center items-center border border-[#E4E4E7] rounded-sm text-[#EF4444]">
        {uncompleted.length}
      </div>
    </div>
  );
};

function maskPhoneNumber(phone: string, numStart = 4, numEnd = 3): string {
  if (phone.length <= numStart + numEnd) return phone;
  const start = phone.slice(0, numStart);
  const end = phone.slice(phone.length - numEnd);
  const maskLength = phone.length - numStart - numEnd;
  return `${start}${"x".repeat(maskLength)}${end}`;
}

interface GetColumnsProps {
  setRowAction: React.Dispatch<
    React.SetStateAction<DataTableRowAction<CallHistory> | null>
  >;
  headersLocales: {
    start: string;
    duration: string;
    holdDuration: string;
    id: string;
    agentName: string;
    type: string;
    extension: string;
    phone: string;
    sentiment: string;
    actions: string;
    summary: string;
    group: string;
    checkList: string;
    violation: string;
    goodSignal: string;
    notice: string;
    tag: string;
    docId: string;
    btnDetail: string;
  };
  t: TFunctionNonStrict<"translation", undefined>;
}

export function getColumns({
  setRowAction,
  headersLocales,
  t,
}: GetColumnsProps): ColumnDef<CallHistory>[] {
  return [
    {
      accessorKey: "start",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.start}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs"
        />
      ),
      cell: ({ row }) => (
        <div className="w-28">
          <span className="text-xs ml-1">
            {formatMilliSeconds(row.original.start, "yyyy/MM/dd HH:mm")}
          </span>
        </div>
      ),
      enableHiding: true,
    },
    {
      accessorKey: "duration",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.duration}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-20"
        />
      ),
      cell: ({ row }) => (
        <div className="min-w-20">
          <p className="text-black text-center text-xs">
            {row.original.duration
              ? secondsToMmSs(row.original.duration)
              : "00:00"}
          </p>
        </div>
      ),
      enableHiding: true,
      enableSorting: true,
    },
    {
      accessorKey: "holdDuration",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.holdDuration}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-20"
        />
      ),
      cell: ({ row }) => (
        <div className="min-w-20">
          <p className="text-black text-center text-xs">
            {row.original.holdDuration
              ? secondsToMmSs(row.original.holdDuration)
              : "00:00"}
          </p>
        </div>
      ),
      enableHiding: true,
      enableSorting: true,
    },
    {
      accessorKey: "id",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.id}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-16"
        />
      ),
      cell: ({ row }) => (
        <div className="w-64">
          <span className=" text-xs">{row.getValue("id")}</span>
        </div>
      ),
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "agent",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.agentName}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-20"
        />
      ),
      cell: ({ row }) => (
        <div className="w-40">
          <span className="text-black text-xs">
            {row.original.agent?.firstName && row.original.agent?.lastName
              ? `${row.original.agent?.firstName} ${row.original.agent?.lastName}`
              : row.original.agent?.email || ""}
          </span>
        </div>
      ),
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "group",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.group}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-12"
        />
      ),
      cell: ({ row }) => {
        const groups = row.original.groups; // cách lưu cũ
        return (
          <div className="min-w-fit">
            <div className="flex gap-1 items-center">
              <span className="text-black text-xs whitespace-nowrap">
                {groups
                  ?.map((group) => group.name)
                  .slice(0, 1)}
              </span>
              {(groups?.map((group) => group.name) || []).length > 1 && (
                <Tooltip
                  className="text-xs"
                  title={
                    <div>
                      {(groups?.map((group) => group.name) || [])
                        .slice(1)
                        .map((group, index) => (
                          <p key={index}>{group}</p>
                        ))}
                    </div>
                  }
                >
                  <Badge variant={"outline"} className="text-xs">
                    +{(groups?.map((group) => group.name) || []).length - 1}
                  </Badge>
                </Tooltip>
              )}
            </div>
          </div>
        );
      },
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "type",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.type}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-20"
        />
      ),
      cell: ({ row }) => (
        <div className="w-24">
          <CallTypeView type={row.getValue("type") ?? CALL_TYPE.INBOUND} />
        </div>
      ),
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "extension",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.extension}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-16"
        />
      ),
      cell: ({ row }) => (
        <div>
          <span className="text-xs whitespace-nowrap">
            {row.original.extension === "null" ? "" : row.original.extension}
          </span>
        </div>
      ),
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "phone",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.phone}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-20"
        />
      ),
      cell: ({ row }) => (
        <div className="w-32">
          <span className="text-black text-xs">
            {/* {maskPhoneNumber(row.getValue("phone") || "")} */}
            {row.getValue("phone")}
          </span>
        </div>
      ),
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "checkList",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.checkList}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-24"
        />
      ),
      cell: ({ row }) => (
        <div className="w-32">
          <div className="flex gap-1">
            <div className="text-xs w-6 h-6 flex justify-center items-center border border-[#008C3F4D] rounded-sm text-[#008C3F]">
              {row.original.info?.aiChecklistOnCall?.completed ?? 0}
            </div>
            <div className="text-xs w-6 h-6 flex justify-center items-center border border-[#E4E4E7] rounded-sm text-[#EF4444]">
              {row.original.info?.aiChecklistOnCall?.uncompleted ?? 0}
            </div>
          </div>
        </div>
      ),
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "sentiment",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.sentiment}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-12"
        />
      ),
      cell: ({ row }) => (
        <div className="w-32">
          <SentimentView sentiments={row.original.sentiments || []} />
        </div>
      ),
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "violation",
      header: ({ column }) => (
        <div className="flex items-center gap-[2px] justify-center">
          <IoWarning size={10} color="#D63120" />
          <DataTableColumnHeader
            column={column}
            title={headersLocales.violation}
            className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-12"
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="w-32 text-center">
          <span className="text-black text-xs">
            {row.original.info?.aiGuidanceTagOnCall?.violation ?? 0}
          </span>
        </div>
      ),
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "goodSignal",
      header: ({ column }) => (
        <div className="flex items-center gap-[2px] justify-center">
          <TbAlertCircleFilled
            size={10}
            color="#008C3F"
            className="rotate-180"
          />
          <DataTableColumnHeader
            column={column}
            title={headersLocales.goodSignal}
            className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-16"
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="w-32 text-center">
          <span className="text-black text-xs">
            {row.original.info?.aiGuidanceTagOnCall?.goodSignal ?? 0}
          </span>
        </div>
      ),
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "notice",
      header: ({ column }) => (
        <div className="flex items-center gap-[2px] justify-center">
          <TbAlertCircleFilled
            size={10}
            color="#1465FF"
            className="rotate-180"
          />
          <DataTableColumnHeader
            column={column}
            title={headersLocales.notice}
            className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-12"
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="w-32 text-center">
          <span className="text-black text-xs">
            {row.original.info?.aiGuidanceTagOnCall?.notice ?? 0}
          </span>
        </div>
      ),
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "tag",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.tag}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-10"
        />
      ),
      cell: ({ row }) => {
        const tags = row.original?.tags || [];
        return (
          <div className="flex gap-1 items-center min-w-20">
            {tags.slice(0, 3).map((tag: string, idx: number) => (
              <Badge key={idx} variant={"outline"} className="text-nowrap">
                {tag}
              </Badge>
            ))}
            {tags.length > 3 && (
              <span className="text-xs">+{tags.length - 3}</span>
            )}
          </div>
        );
      },
      enableHiding: true,
      enableSorting: false,
    },
    {
      accessorKey: "docId",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.docId}
          className="font-medium text-gray-500 dark:text-gray-400 text-xs min-w-24"
        />
      ),
      cell: ({ row }) => {
        const knowledgeIds = row.original.info?.topicIds || []; // row.original.info?.topicIds
        return (
          <Tooltip
            className="text-xs"
            title={
              <div>
                {knowledgeIds.map((topicId: string) => (
                  <p>{topicId}</p>
                ))}
              </div>
            }
            disabled={!knowledgeIds.length}
          >
            {/* <div className="flex gap-1 items-center min-w-20">
              {knowledgeIds.slice(0, 1).map((knowledgeId, idx) => (
                <Badge key={idx} variant={"outline"} className="text-nowrap">
                  {knowledgeId}
                </Badge>
              ))}
              {knowledgeIds.length > 1 && (
                <span className="text-xs">+{knowledgeIds.length - 1}</span>
              )}
            </div> */}
            {knowledgeIds.length > 0 && (
              <Badge variant={"secondary"}>{knowledgeIds.length}</Badge>
            )}
          </Tooltip>
        );
      },
      enableHiding: true,
      enableSorting: false,
    },
    {
      id: "actions",
      accessorKey: "actions",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={headersLocales.actions}
          className=" font-medium text-gray-500 dark:text-gray-400 text-xs ml-1 min-w-20"
        />
      ),
      cell: function Cell({ row }) {
        return (
          <div className="flex items-center justify-start w-32">
            <SummaryView content={row.original.mainSummary || ""} />
            <div className="border border-gray-200 h-2.5 w-[1px] ml-1 mr-2" />
            <Link
              to={navigationRoutes.callHistoryDetail(row.original.id)}
              className="flex items-center text-xs gap-1"
            >
              <span className="text-blue-primary">
                {headersLocales.btnDetail}
              </span>
              <FaAngleRight className="text-black" />
            </Link>
          </div>
        );
      },
      enableHiding: true,
      enableSorting: false,
      enablePinning: true,
    },
  ];
}
