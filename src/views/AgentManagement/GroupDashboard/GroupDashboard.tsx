import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { map } from "lodash";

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
import { STATUS_WORKING_INITIAL } from "@/entities/SeatingManagement/constant/StatusWorking";
import { CALL_TYPE } from "@/entities/CallHistory/types";
import SkeletonCard from "@/entities/SeatingManagement/ui/SeatCard/SkeletonCard";
import { formatGenesysStatus } from "@/utils/genesysStatus";
import {
  GENESYS_STATUS_ARRAY,
  genesysStatusDataList,
} from "@/constants/genesys-status.constant";
import { HOLD_STATUS } from "@/entities/SeatingManagement/constant/call";
import { useUserGroupByUser } from "@/entities/SeatingManagement/service/seatService";
import AgentStatusSummary from "@/components/agent-management/AgentStatusSummary/AgentStatusSummary";
import { VirtualizedSeatGrid } from "@/components/agent-management/VirtualizedSeatGrid";

  const GRID_LAYOUT_DATA = [
    { label: "3", value: "3" },
    { label: "4", value: "4" },
    { label: "5", value: "5" },
  ];

type GroupDashboardProps = {
  managedAgent?: User[];
  incallList: TCall[];
  loading: boolean;
  isSpecialTracking?: boolean;
  newAgentExtension?: TGenesysNewExtension;
};

export function GroupDashboard({
  managedAgent,
  incallList,
  loading,
  isSpecialTracking = false,
  newAgentExtension,
}: GroupDashboardProps) {
  const { t } = useTranslation();
  const { userOnlineStatusList } = useContext(UserOnlineContext);
  const { data: groupManagementListData, isLoading: isGroupLoading } =
    useUserGroupByUser("active");

  const [openInfoSheet, setOpenInfoSheet] = useState(false);
  const [rawAgentList, setRawAgentList] = useState<User[]>();

  // Dùng cho sheet detail
  const [agentIdSelected, setAgentIdSelected] = useState<string>();

  const [filterState, setFilterState] = useState<{
    genesysStatus: string[];
    group: string[];
    gridLayout: string;
  }>({
    genesysStatus: [],
    group: [],
    gridLayout: localStorage.getItem("managementLayout") || "4",
  });

  // Container ref to calculate size
  const containerRef = useRef<HTMLDivElement | null>(null);

  const genesysStatusOptions = GENESYS_STATUS_ARRAY.filter(
    (item) => item.key !== genesysStatusDataList.offline
  )

  const handleFilterChange = (key: keyof typeof filterState, value: any) => {
    setFilterState((prevFilter) => ({
      ...prevFilter,
      [key]: value,
    }));
  };

  const handleOpenInfoSheet = (
    agentIdSelected: string,
    isSpecialTracking: boolean = false
  ) => {
    setAgentIdSelected(agentIdSelected);
    setOpenInfoSheet(true);
  };

  useEffect(() => {
    if (!managedAgent) return;

    const formattedUsers = map(managedAgent, user => {
      const formattedStatus = formatGenesysStatus(user.genesysData?.status ?? "");

      return {
        ...user,
        statusGenesys: formatGenesysStatus(user.statusGenesys),
        genesysData: user.genesysData
          ? { ...user.genesysData, status: formattedStatus }
          : { status: formattedStatus, timestamp: Date.now() }, // fallback nếu null
      };
    });

    setRawAgentList(formattedUsers);
  }, [managedAgent]);

  useEffect(() => {
    if (!newAgentExtension) return;

    setRawAgentList((prevList) => {
      if (!prevList) return prevList;

      const index = prevList.findIndex(
        (agent) => agent.id === newAgentExtension.userId
      );
      if (index === -1) return prevList; // không thay đổi gì

      const updatedList = [...prevList];
      updatedList[index] = {
        ...updatedList[index],
        extension: newAgentExtension.newExtension,
      };
      return updatedList;
    });
  }, [newAgentExtension]);

  const holderAgentIds = useMemo(() => {
  return new Set(incallList?.filter(c => c.holdStatus === HOLD_STATUS.CHANNEL_HOLD).map(c => c.agentId));
  }, [incallList]);

  const callMap = useMemo(() => {
    return new Map(incallList?.map(c => [c.agentId, c]));
  }, [incallList]);

  const onlineSet = useMemo(() => new Set(userOnlineStatusList), [userOnlineStatusList]);
  const statusFilterSet = useMemo(() => new Set(filterState.genesysStatus), [filterState.genesysStatus]);
  const groupFilterSet = useMemo(() => new Set(filterState.group), [filterState.group]);

  const { currentUsers, currentCallStatuses, specialTrackingAgents } = useMemo(() => {
    if (!rawAgentList?.length) return { currentUsers: [], currentCallStatuses: [], specialTrackingAgents: [] };

    const users: User[] = [];
    const callStatuses: TCurrentCallStatus[] = [];
    const special: User[] = [];

    for (const agent of rawAgentList) {
      // 1. Special tracking
      if (isSpecialTracking && agent.specialTracking !== isSpecialTracking) continue;
      if (agent.specialTracking === isSpecialTracking) special.push(agent);

      // 2. Xác định status đang hiển thị
      const statusDisplay = holderAgentIds.has(agent.id)
        ? HOLD_STATUS.CHANNEL_HOLD
        : agent.statusGenesys || genesysStatusDataList.offline;

      // 3. Lọc theo status
      if (
        statusFilterSet.size &&
        !statusFilterSet.has("all") &&
        !statusFilterSet.has(statusDisplay)
      ) continue;

      // 4. Lọc theo group
      if (groupFilterSet.size && !agent.groupIds?.some(g => groupFilterSet.has(g))) continue;

      // 5. Push agent hợp lệ
      users.push(agent);

      // 6. Build Call Status (trong cùng 1 vòng)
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
      // console.log("matchingCall:", matchingCall);
      // console.log("agent:", agent.username);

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

    // 7. Sort users (không tạo array mới trung gian)
    users.sort((a, b) => {
      const aOnline = onlineSet.has(a.id);
      const bOnline = onlineSet.has(b.id);
      if (aOnline !== bOnline) return aOnline ? -1 : 1;
      return aOnline
        ? (a.statusChangedTime ?? 0) - (b.statusChangedTime ?? 0)
        : (b.statusChangedTime ?? 0) - (a.statusChangedTime ?? 0);
    });

    return {
      currentUsers: users,
      currentCallStatuses: callStatuses,
      specialTrackingAgents: special,
    };
  }, [
    rawAgentList,
    isSpecialTracking,
    holderAgentIds,
    callMap,
    onlineSet,
    statusFilterSet,
    groupFilterSet,
  ]);


  return (
    <>
      <div className="flex items-center justify-between px-6 py-2 -mt-2 bg-white">
        <p className="text-dark-text-primary text-sm font-semibold">
          {t("seatingManagement.allDevices", {
            quantity: specialTrackingAgents?.length ?? 0,
          })}
        </p>
        <div className="flex items-center gap-2">
          <MultiSelect
            title={t("common.status")}
            className="min-h-9 shadow-sm"
            options={genesysStatusOptions.map((item) => ({
              label: t(`seatingManagement.genesysFilter.${item.key}`),
              value: item.value,
            }))}
            placeholder={t("seatingManagement.statusGenesys")}
            defaultValue={genesysStatusOptions.map((item) => item.value)}
            onValueChange={(value) => {
              if (value.length === genesysStatusOptions.length) {
                return handleFilterChange("genesysStatus", ["all"]);
              }
              handleFilterChange("genesysStatus", value);
            }}
          />
          <MultiSelect
            title={t("seatingManagement.group")}
            className="min-h-9 shadow-sm"
            options={
              groupManagementListData?.map((group) => ({
                label: group.name,
                value: group.id,
              })) ?? []
            }
            placeholder={t("seatingManagement.selectGroup")}
            defaultValue={groupManagementListData?.map((group) => group.id)}
            onValueChange={(value) => handleFilterChange("group", value)}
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
                      {GRID_LAYOUT_DATA.find(
                        (item) => item.value === filterState.gridLayout
                      )?.label || "4"}
                    </p>
                  </div>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {GRID_LAYOUT_DATA.map((item) => (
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
          ref={containerRef}
          className={cn(
            "h-[calc(100vh-310px)] bg-white rounded-lg border",
          )}
        >
          
          {(loading || isGroupLoading) ? (
            <div className={cn("grid gap-2 p-2", `grid-cols-${filterState.gridLayout}`)}>
              {Array.from({ length: Number(filterState?.gridLayout ?? 4) }).map(
                (_, index) => <SkeletonCard key={index} />
              )}
            </div>
          ) : currentUsers.length > 0 ? (
            <VirtualizedSeatGrid
              users={currentUsers}
              callStatuses={currentCallStatuses}
              userOnlineStatusList={userOnlineStatusList}
              columns={parseInt(filterState.gridLayout)}
              containerHeight={containerRef.current?.clientHeight ?? window.innerHeight}
              containerWidth={containerRef.current?.clientWidth ?? window.innerWidth}
              onOpenDetails={handleOpenInfoSheet}
            />
          ) : (
            <div className="w-full h-full flex justify-center items-center p-4">
              <p>{t("common.noData")}</p>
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
  )
}
