import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import uniq from "lodash/uniq";

import { MdGridView } from "react-icons/md";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { MultiSelect } from "@/components/shadcn/multi-select";

import UserOnlineContext from "@/providers/context/UserOnlineContext";
import CallInfoSheet from "@/entities/SeatingManagement/ui/CallInfoSheet/CallInfoSheet";
import type { User } from "@/@types/users";
import { STATUS_WORKING_INITIAL } from "@/entities/SeatingManagement/constant/StatusWorking";
import { CALL_TYPE } from "@/entities/CallHistory/types";
import { SeatCard } from "@/entities/SeatingManagement/ui/SeatCard";
import SkeletonCard from "@/entities/SeatingManagement/ui/SeatCard/SkeletonCard";
import { useGetAllAgentGroupByBranch } from "@/views/SettingSeatMap/service/settingSeatMapService";
import {
  GENESYS_STATUS_ARRAY,
  genesysStatusDataList,
} from "@/constants/genesys-status.constant";
import { formatGenesysStatus } from "@/utils/genesysStatus";
import { HOLD_STATUS } from "@/entities/SeatingManagement/constant/call";
import AgentStatusSummary from "@/components/agent-management/AgentStatusSummary/AgentStatusSummary";

type SeatDashboardProps = {
  managedAgent?: User[];
  incallList: TCall[];
  loading: boolean;
  newAgentExtension?: TGenesysNewExtension;
};

export function SeatDashboard({
  managedAgent,
  incallList,
  loading,
  newAgentExtension,
}: SeatDashboardProps) {
  const { t } = useTranslation();
  const { userOnlineStatusList } = useContext(UserOnlineContext);
  const { data: fetchedBranches, isLoading: isAgentGroupLoading, refetch: refetchBranches } =
    useGetAllAgentGroupByBranch();

  const gridLayoutData = [
    { label: "3", value: "3" },
    { label: "4", value: "4" },
    { label: "5", value: "5" },
  ];

  const genesysStatusOptions = GENESYS_STATUS_ARRAY.filter(
    (item) => item.key !== genesysStatusDataList.offline
  )

  const [rawAgentListInBranch, setRawAgentListInBranch] =
    useState<IAgentInBranch[]>();
  const [filterState, setFilterState] = useState<{
    genesysStatus: string[];
    branch: string[];
    gridLayout: string;
  }>({
    genesysStatus: [],
    branch: ["all"],
    gridLayout: localStorage.getItem("managementLayout") || "4",
  });

  // Dùng cho sheet detail
  const [agentIdSelected, setAgentIdSelected] = useState<string>();
  const [openInfoSheet, setOpenInfoSheet] = useState(false);

  const getAgentInBranch = (
    branchData: TBranchData[],
    agentInGroup: User[]
  ): IAgentInBranch[] => {
    const agentMap = new Map(agentInGroup.map(a => [a.id, a]));

    const result: IAgentInBranch[] = [];

    for (const branch of branchData) {
      for (const user of branch.usersByExtension) {
        const matched = agentMap.get(user.id) as IAgentInBranch;
        if (!matched) continue;

        result.push({
          ...matched,
          branch: branch.branch,
          role: matched.role ?? "member",
          statusGenesys: formatGenesysStatus(matched.statusGenesys ?? ""),
          genesysData: {
            status: formatGenesysStatus(matched.genesysData?.status ?? ""),
            timestamp: matched.genesysData?.timestamp ?? 0,
          },
        });
      }
    }

    return result;
  };

  const handleFilterChange = useCallback(
    (key: keyof typeof filterState, value: any) => {
      setFilterState((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  const handleSelectBranch = (branchSelected: string[]) => {
    let branchMapping: string[] = branchSelected.map((value) => value);
    if (filterState.branch.some((item) => item === "all")) {
      branchMapping = branchSelected
        .filter((value) => value !== "all")
        .map((value) => value);
    } else if (branchSelected.some((item) => item === "all")) {
      branchMapping = ["all"];
    }

    handleFilterChange("branch", branchMapping);
  };

  const handleOpenInfoSheet = (
    agentId: string,
    isSpecialTracking: boolean = false
  ) => {
    setAgentIdSelected(agentId);
    setOpenInfoSheet(true);
  };

  useEffect(() => {
    if (!fetchedBranches || !managedAgent) return;

    const agentMappingGroup = getAgentInBranch(
      fetchedBranches,
      managedAgent
    );
    setRawAgentListInBranch(agentMappingGroup);
  }, [fetchedBranches, managedAgent]);

  useEffect(() => {
    if (!newAgentExtension) return;

    refetchBranches();
  }, [newAgentExtension]);

  const holdAgentIds = useMemo(() => 
    new Set(incallList.filter(c => c.holdStatus === HOLD_STATUS.CHANNEL_HOLD).map(c => c.agentId))
  , [incallList]);

  const onlineSet = useMemo(() => new Set(userOnlineStatusList), [userOnlineStatusList]);

  const callMap = useMemo(() => new Map(incallList.map(c => [c.agentId, c])), [incallList]);

  const branchFilter = useMemo(
    () => filterState.branch.length && !filterState.branch.includes("all") ? new Set(filterState.branch) : null,
    [filterState.branch]
  );

  const statusFilter = useMemo(
    () => filterState.genesysStatus.length && !filterState.genesysStatus.includes("all")
      ? new Set(filterState.genesysStatus)
      : null,
    [filterState.genesysStatus]
  );
  const { currentUsers, currentCallStatuses, onlineAgent } = useMemo(() => {
    if (!rawAgentListInBranch?.length) return { currentUsers: [], currentCallStatuses: [], onlineAgent: [] };

    const users: IAgentInBranch[] = [];
    const callStatuses: TCurrentCallStatus[] = [];
    const online: IAgentInBranch[] = [];

    for (const agent of rawAgentListInBranch) {
      // Online check (thay thế onlineAgent.filter)
      const isOnline = onlineSet.has(agent.id) && agent.statusGenesys !== genesysStatusDataList.offline;
      if (!isOnline) continue;
      online.push(agent);

      // Branch filter
      if (branchFilter && !branchFilter.has(agent.branch)) continue;

      // Status display
      const statusDisplay = holdAgentIds.has(agent.id)
        ? HOLD_STATUS.CHANNEL_HOLD
        : agent.statusGenesys || genesysStatusDataList.offline;

      // Genesys status filter
      if (statusFilter && !statusFilter.has(statusDisplay)) continue;

      // ✅ Agent hợp lệ → push vào list chính
      users.push(agent);

      // ✅ Build call status trong cùng vòng lặp (không map sau)
      const matchingCall = callMap.get(agent.id);
      const baseStatus: TCurrentCallStatus = {
        ...STATUS_WORKING_INITIAL,
        lastCallTime: agent.lastCallTime || 0,
        agentId: agent.id,
      };

      if (!matchingCall) {
        callStatuses.push(baseStatus);
        continue;
      }

      callStatuses.push({
        ...baseStatus,
        state: matchingCall.status,
        direction: [CALL_TYPE.CALLIN, CALL_TYPE.CALLOUT].includes(matchingCall.type)
          ? matchingCall.type
          : CALL_TYPE.CALLIN,
        warningLabel: matchingCall.warningLabel ?? [],
        customerEmotion: matchingCall.customerEmotion,
        callId: matchingCall.id,
        callNumber: matchingCall.phone,
        startTime: matchingCall.createdAt,
        lastCallTime: matchingCall.end,
        bannedKeywords: matchingCall.bannedKeywords ?? [],
        hold: {
          status: matchingCall.holdStatus ?? HOLD_STATUS.CHANNEL_UNHOLD,
          duration: matchingCall.holdDuration || 0,
          times: matchingCall.holdTimes || [],
        },
        mainCallId: matchingCall.mainCallId,
      });
    }

    // ✅ Sort duy nhất 1 lần
    users.sort((a, b) => (a.statusChangedTime ?? 0) - (b.statusChangedTime ?? 0));

    return {
      currentUsers: users,
      currentCallStatuses: callStatuses,
      onlineAgent: online,
    };
  }, [rawAgentListInBranch, onlineSet, holdAgentIds, callMap, branchFilter, statusFilter]);


  const filtedBranches = useMemo(() => {
    const branchMapping = (fetchedBranches ?? []).map(({ branch }) => branch);

    return uniq(branchMapping);
  }, [fetchedBranches]);

  return (
    <>
      <div className="flex items-center justify-between px-6 py-2 -mt-2 bg-white">
        <p className="text-dark-text-primary text-sm font-semibold">
          {t("seatingManagement.allDevices", {
            quantity: onlineAgent?.length ?? 0,
          })}
        </p>
        <div className="flex items-center gap-2">
          {/* <FilterManagement filterData={filterDataList}></FilterManagement> */}
          <MultiSelect
            title={t("common.status")}
            className="min-h-9 shadow-sm"
            options={genesysStatusOptions.map((item) => ({
              label: t(`seatingManagement.genesysFilter.${item.key}`),
              value: item.value,
            }))}
            placeholder={t("seatingManagement.statusGenesys")}
            defaultValue={genesysStatusOptions.map((item) => item.value)}
            onValueChange={(value) =>
              handleFilterChange("genesysStatus", value)
            }
          />
          <MultiSelect
            title={t("settingSeatMap.seatMap.branch.labelFilter")}
            className="min-h-9 shadow-sm"
            options={filtedBranches.map((branch) => ({
              label: branch,
              value: branch,
            }))}
            placeholder={t("presentSeatManagement.selectLocation")}
            defaultValue={filtedBranches}
            onValueChange={(value) => handleSelectBranch(value)}
          />

          <Select
            defaultValue={filterState.gridLayout}
            value={filterState.gridLayout}
            onValueChange={(value) => {
              handleFilterChange("gridLayout", value);
              localStorage.setItem("managementLayout", value);
            }}
          >
            <SelectTrigger className="bg-white">
              <SelectValue>
                <div className="flex items-center gap-2 text-[14px] pr-2">
                  <p className="text-dark-text-secondary">
                    <MdGridView className="size-4" />
                  </p>
                  <div className="w-8">
                    <p className="text-dark-text-primary">
                      {gridLayoutData.find(
                        (item) => item.value === filterState.gridLayout
                      )?.label || "4"}
                    </p>
                  </div>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {gridLayoutData.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="px-6">
        <AgentStatusSummary
          userList={currentUsers.filter(
            (agent) =>
              agent.genesysData?.status !== genesysStatusDataList.offline &&
              agent.extension
          )}
          incallListSelected={incallList}
        />
        <div
          className={cn(
            "h-[calc(100vh-310px)] overflow-auto grid gap-2 p-2 bg-white rounded-lg border",
            `grid-cols-${filterState.gridLayout}`
          )}
        >
          {(loading || isAgentGroupLoading) ? (
            Array.from({ length: Number(filterState?.gridLayout ?? 4) }).map(
              (_, index) => <SkeletonCard key={index} />
            )
          ) : currentUsers && currentUsers.length > 0 ? (
            currentUsers.map((agentData, index) => (
              <SeatCard
                key={agentData.id}
                agentData={agentData}
                className={cn(
                  "col-span-1",
                  currentUsers.length > parseInt(filterState.gridLayout) &&
                    "min-h-[350px] h-full"
                )}
                callStatus={currentCallStatuses.find(
                  (status) => status.agentId === agentData?.id
                )}
                genesysStatus={agentData.statusGenesys}
                isAgentOnline={userOnlineStatusList.some(
                  (agent) => agent === agentData?.id
                )}
                onOpenDetails={handleOpenInfoSheet}
              />
            ))
          ) : (
            <div
              className="center pt-4"
              style={{
                gridColumn: `span ${filterState.gridLayout} / span ${filterState.gridLayout}`,
              }}
            >
              <p className="">{t("common.noData")}</p>
            </div>
          )}
        </div>
      </div>
      <CallInfoSheet
        open={openInfoSheet}
        agentData={currentUsers.find((agent) => agent.id === agentIdSelected)}
        callStatus={currentCallStatuses.find(
          (status) => status.agentId === agentIdSelected
        )}
        onOpen={setOpenInfoSheet}
      />
    </>
  );
}
