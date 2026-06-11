import { useTranslation } from "react-i18next";
import { formatDistanceToNow } from "date-fns";
import { enUS, vi } from "date-fns/locale";
import { useChatUI } from "@/contexts/ChatUIContext";

import { IoChatbubbleSharp } from "react-icons/io5";
import { Separator } from "@/components/shadcn/separator";
import { Monitor } from "lucide-react";

import { PermissionCode, type User } from "@/@types/users";
import AgentAvatar from "../AgentAvatar";
import {
  useFriendHasUnread,
  useFriendUnreadCount,
} from "@/hooks/useFriendUnreadCount";
import CustomTooltip from "@/components/template/CustomTooltip";
import { cn } from "@/lib/utils";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import { formatMilliSeconds, localeTimeMapping } from "@/utils/formatTime";
import { usePermissions } from "@/hooks/usePermissions";
import { useCurrentUser } from "@/entities/User/service/userService";
import { useMemo } from "react";

type AgentOutcallCardProps = {
  isAgentOnline?: boolean;
  agentData: User;
  callStatus: TCurrentCallStatus;
  onOpenDetailSheet: (agentData: User, status: TCurrentCallStatus) => void;
};

function AgentOutcallCard({
  isAgentOnline,
  agentData,
  callStatus,
  onOpenDetailSheet,
}: AgentOutcallCardProps) {
  const { t, i18n } = useTranslation();
  const { data: currentUser } = useCurrentUser();
  const { hasPermission } = usePermissions();
  const { openChat } = useChatUI();
  const currentLocale = localeTimeMapping[i18n.language] || enUS;
  const unreadCount = useFriendUnreadCount(agentData.id || "");
  const hasUnread = useFriendHasUnread(agentData.id || "");
  const hasLiveChatPermission =
    hasPermission(PermissionCode.LIVE_CHAT) && currentUser?.id !== agentData.id;
  const lastCallTime = agentData?.lastCallTime
    ? formatDistanceToNow(new Date(agentData.lastCallTime), {
        addSuffix: true,
        locale: currentLocale,
      })
    : "N/A";

  const handleOpenDetailSheet = () => {
    onOpenDetailSheet(agentData, callStatus);
  };

  const handleOpenChatBox = () => {
    if (agentData.id) {
      openChat(agentData.id);
    }
  };

  return (
    <div className="flex flex-col gap-5 h-full w-full">
      <div
        className={cn(
          "flex items-center justify-end w-full",
          agentData.statusGenesys !== genesysStatusDataList.offline &&
            hasLiveChatPermission &&
            "h-7"
        )}
      >
        {agentData.statusGenesys !== genesysStatusDataList.offline &&
          hasLiveChatPermission && (
            <CustomTooltip title={t("seatingManagement.messageTitle")}>
              <button
                className={cn(
                  "relative w-7 h-7 center rounded-full",
                  hasUnread ? "bg-[#1465FF0D]" : "bg-[#F4F4F5]"
                )}
                onClick={handleOpenChatBox}
              >
                <IoChatbubbleSharp
                  className={cn(
                    "w-4 h-4",
                    hasUnread ? "text-blue-primary" : "text-[#18181BB2]"
                  )}
                />
                {unreadCount > 0 && (
                  <div
                    className={cn(
                      "absolute -top-[2px] -right-1 text-[10px] text-white w-4 h-4 rounded-full bg-[#EF4444] border border-white",
                      unreadCount > 10 && "w-5"
                    )}
                  >
                    {(unreadCount ?? 0) > 10 ? "10+" : unreadCount}
                  </div>
                )}
              </button>
            </CustomTooltip>
          )}
      </div>
      <div className="flex flex-col flex-grow items-center gap-2">
        <div className="w-fit">
          <AgentAvatar
            avatarUrl={agentData.avatarUrl || ""}
            fallback={`${agentData.firstName} ${agentData.lastName}`}
            isAgentOnline={isAgentOnline}
            onAvatarClick={handleOpenDetailSheet}
          />
        </div>
        <div className="text-center">
          <p className="text-dark-text-primary text-[13px] font-medium">
            {`${agentData.firstName} ${agentData.lastName}`}
          </p>
          <p className="text-dark-text-secondary text-[11px] font-normal text-center mt-1">
            {`${isAgentOnline ? t("seatingManagement.onlineTime") : t("seatingManagement.offlineTime")}: ${formatMilliSeconds(agentData.statusChangedTime, "HH:mm")}`}
          </p>
        </div>
        <div className="border-t border-dashed w-2/3 my-1" />

        {agentData.statusGenesys !== genesysStatusDataList.offline ? (
          <p className="text-dark-text-secondary text-[11px] font-normal text-center">
            {t("seatingManagement.lastCall")}: {lastCallTime}
          </p>
        ) : (
          <>
            <p className="text-[11px]">
              {t("seatingManagement.latestActivity")}
            </p>
            <div className="flex gap-2 text-[#09090B] text-[11px]">
              <span>{lastCallTime}</span>
              <Separator orientation="vertical" className="" />
              <div className="flex gap-1 items-center">
                <Monitor size={14} />
                {t("seatingManagement.extension")}{' '}
                {agentData.extension}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AgentOutcallCard;
