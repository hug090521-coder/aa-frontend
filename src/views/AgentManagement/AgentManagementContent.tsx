import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { chain, keyBy } from "lodash";
import { Helmet } from "react-helmet-async";

import { SeatDashboard } from "./SeatDashboard";
import { fetchLastCallByAgent, useManagedUser } from "@/entities/SeatingManagement/service/seatService";
import ContentTabManagement, {
  type TabDataType,
} from "@/components/agent-management/ContentTabManagement/ContentTabManagement";
import { PresentationDashboard } from "./PresentationDashboard";
import { GroupDashboard } from "./GroupDashboard";
import UserOnlineContext from "@/providers/context/UserOnlineContext";
import { useCallSocketContext } from "@/providers/context/UseCallSocketContext";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import { formatGenesysStatus } from "@/utils/genesysStatus";
import useUpdateAgentStatus from "@/entities/SeatingManagement/lib/useUpdateAgentStatus";

export default function AgentManagementContent() {
  const { t } = useTranslation();
  const { newUserStatus } = useContext(UserOnlineContext);
  const { data: managedUserData, isLoading: isManagedUserLoading } = useManagedUser();

  const getCallFirstTime = useRef(false)
  const [agentManagedList, setAgentManagedList] = useState<User[]>([]);

  const { alertInCall, callData } = useCallSocketContext();
  const {
    incallList,
    genesysStatus,
    newAgentExtension,
    callEnd,
    setIncallList,
  } = callData;
  
  const { handleSetRaiseHandState } = alertInCall;
  useUpdateAgentStatus(setAgentManagedList, { genesysStatus, newUserStatus, callEnd });

  useEffect(() => {
    if (!incallList) return;
    incallList.forEach((call) => {
      if (call?.raiseHand) {
        handleSetRaiseHandState(call.id, call.raiseHand);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incallList.length]);

  useEffect(() => {
    if (!managedUserData) return;

    setAgentManagedList(managedUserData);
  }, [managedUserData])
  

  useEffect(() => {
    if (!managedUserData || getCallFirstTime.current) return;

    (async () => {
      // 2. Lấy userIds có status = afterCallWork
      const agentIdsInCall = chain(managedUserData)
        .filter(
          // lọc theo status
          (u) => {
            const genesysStatus = formatGenesysStatus(u.statusGenesys ?? "")
            const agentInCall = 
              genesysStatus === genesysStatusDataList.interacting || genesysStatus === genesysStatusDataList.afterCallWork
            return agentInCall
          }
        )
        .map(agent => agent.id)
        .value();

      // Nếu không có user nào cần check thì bỏ qua gọi API
      if (agentIdsInCall.length === 0) return;

      try {
        // 3. Gọi API lấy last call theo userIds
        const callData = await fetchLastCallByAgent(agentIdsInCall);

        // 4. Merge với incallList cũ (ưu tiên lastCallRes overwrite prev)
        setIncallList((prev) => {
          // dùng keyBy để biến mảng thành object { compositeKey: item }
          const merged = {
            ...keyBy(prev, (item) => `${item.id}_${item.agentId}`),
            ...keyBy(callData, (item) => `${item.id}_${item.agentId}`),
          };

          // lấy value ra thành mảng → return state mới
          return Object.values(merged);
        });

        getCallFirstTime.current = true;
      } catch (error) {
        throw error instanceof Error ? error : new Error(String(error));
      }
    })();
  }, [managedUserData, setIncallList]);

  const isLoadingAll = useMemo(
    () => isManagedUserLoading,
    [isManagedUserLoading]
  );

  const tabDataList = useMemo<TabDataType[]>(
    () => [
      {
        label: t("agentManagement.seatManagement"),
        value: "seat",
        tabContentNode: (
          <SeatDashboard
            managedAgent={agentManagedList}
            incallList={incallList}
            newAgentExtension={newAgentExtension}
            loading={isLoadingAll}
          />
        ),
      },
      {
        label: t("agentManagement.groupManagement"),
        value: "group",
        tabContentNode: (
          <GroupDashboard
            managedAgent={agentManagedList}
            incallList={incallList}
            newAgentExtension={newAgentExtension}
            loading={isLoadingAll}
          />
        ),
      },
      {
        label: t("agentManagement.layoutManagement"),
        value: "layout",
        tabContentNode: (
          <PresentationDashboard
            inCallList={incallList}
            newAgentExtension={newAgentExtension}
            managedAgent={agentManagedList}
          />
        ),
      },
      {
        label: t("agentManagement.specialSupervision"),
        value: "special",
        tabContentNode: (
          <GroupDashboard
            isSpecialTracking
            managedAgent={agentManagedList}
            incallList={incallList}
            newAgentExtension={newAgentExtension}
            loading={isLoadingAll}
          />
        ),
      },
    ],
    [incallList, agentManagedList, isLoadingAll, newAgentExtension, t]
  );

  return (
    <>
      <Helmet>
        <title>{`${t("agentManagement.title")} – Agent Assist`}</title>
      </Helmet>
      <ContentTabManagement tabData={tabDataList} />
    </>
  );
}
