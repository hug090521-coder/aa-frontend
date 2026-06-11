import { memo, useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import UserOnlineContext from "@/providers/context/UserOnlineContext";
import type { IAvatar } from "@/components/shadcn/avatar-group";
import type { User } from "@/@types/users";
import type { TAgentStatusSummaryData } from "./types";
import AvatarGroup from "@/components/shadcn/avatar-group";
import { STATUS_CALL_ICON } from "@/constants/call.constant";
import { CALL_TYPE } from "@/entities/CallHistory/types";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";

type AgentStatusSummaryProps = {
  userList?: User[];
  incallListSelected: TCall[];
};

function AgentStatusSummary({
  userList,
  incallListSelected,
}: AgentStatusSummaryProps) {
  const { t } = useTranslation();

  const { userOnlineStatusList } = useContext(UserOnlineContext);

  const [avatarList, setAvatarList] = useState<IAvatar[]>([]);
  const [agentActiveSummary, setAgentActiveSummary] =
    useState<TAgentStatusSummaryData>({
      total: [],
      Callin: 0,
      Callout: 0,
    });

  useEffect(() => {
    if (!userList) return;

    // Lấy danh sách user hợp lệ (online & không offline)
    // Tạo set chứa userId online
    const onlineUserSet = new Set(
      userOnlineStatusList
    );

    const activeUsers = userList.filter(
      (u) =>
        onlineUserSet.has(u.id) &&
        u.statusGenesys !== genesysStatusDataList.offline
    );

    const activeUserIds = new Set(activeUsers.map((u) => u.id));

    // Tính Callin / Callout (chỉ đếm call của user trong activeUsers)
    const countedAgents = new Set<string>();

    const { Callin, Callout } = incallListSelected.reduce(
      (acc, call) => {
        if (!call.agentId || !activeUserIds.has(call.agentId)) return acc;

        // Nếu agentId đã được tính thì bỏ qua
        if (countedAgents.has(call.agentId)) return acc;
        countedAgents.add(call.agentId);

        const direction =
          call?.type === CALL_TYPE.CALLIN || call?.type === CALL_TYPE.CALLOUT
            ? call.type
            : CALL_TYPE.CALLIN;

        if (direction === CALL_TYPE.CALLIN) acc.Callin++;
        else if (direction === CALL_TYPE.CALLOUT) acc.Callout++;

        return acc;
      },
      { Callin: 0, Callout: 0 }
    );

    // Cập nhật avatar list
    const avatars: IAvatar[] = activeUsers.map((item) => ({
      avatarUrl: item.avatarUrl || "",
      fallbackName: `${item.firstName} ${item.lastName}`,
    }));

    setAvatarList(avatars);

    // Update summary
    setAgentActiveSummary({
      total: activeUsers,
      Callin,
      Callout,
    });
  }, [userList, userOnlineStatusList, incallListSelected]);

  const avalabelUser = agentActiveSummary.total.filter((user: User) => user.statusGenesys === genesysStatusDataList.idle || user.statusGenesys === genesysStatusDataList.notResponding)

  return (
    <div className="grid grid-cols-12 gap-2 my-2">
      <div className="col-span-5 flex items-center justify-between h-14 bg-white p-4 border rounded-lg">
        <div className="flex items-center gap-2">
          <p className="text-dark-text-secondary">
            {t("agentManagement.statusSummary.present")}:
          </p>
          <p className="font-semibold text-dark-text-primary">
            {agentActiveSummary.total.length} CM
          </p>
        </div>
        <AvatarGroup limit={4} avatarData={avatarList} avatarSize={28} />
      </div>
      <div className="col-span-5 flex items-center justify-between h-14 bg-white p-4 border rounded-lg">
        <div className="flex items-center gap-2">
          <p className="text-dark-text-secondary">
            {t("agentManagement.statusSummary.incall")}:
          </p>
          <p className="font-semibold text-dark-text-primary">
            {agentActiveSummary.Callin + agentActiveSummary.Callout} CM
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-1">
              {(() => {
                const Icon = STATUS_CALL_ICON.CALLIN.icon;
                const statusColor = STATUS_CALL_ICON.CALLIN.color;
                return (
                  <Icon className="size-4" style={{ color: statusColor }} />
                );
              })()}
              <p className="">
                {t("agentManagement.statusSummary.incomingCall")}:
              </p>
            </div>
            <div className="font-semibold text-dark-text-primary">
              {agentActiveSummary.Callin}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-1">
              {(() => {
                const Icon = STATUS_CALL_ICON.CALLOUT.icon;
                const statusColor = STATUS_CALL_ICON.CALLOUT.color;
                return (
                  <Icon className="size-4" style={{ color: statusColor }} />
                );
              })()}
              <p className="">
                {t("agentManagement.statusSummary.outgoingCall")}:
              </p>
            </div>
            <div className="font-semibold text-dark-text-primary">
              {agentActiveSummary.Callout}
            </div>
          </div>
        </div>
      </div>
      <div className="col-span-2 flex items-center h-14 bg-white p-4 border rounded-lg">
        <div className="flex items-center gap-2">
          <p className="text-dark-text-secondary">
            {t("agentManagement.statusSummary.free")}:
          </p>
          <p className="font-semibold text-dark-text-primary">
            {Math.max(
              0,
              avalabelUser.length
            )}{" "}
            CM
          </p>
        </div>
      </div>
    </div>
  );
}

export default memo(AgentStatusSummary);
