import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { useChatUI } from "@/contexts/ChatUIContext";
import { IoChatbubbleSharp } from "react-icons/io5";

import CustomTooltip from "@/components/template/CustomTooltip";
import CallAvatar from "./CallAvatar";
import { MdWavingHand } from "react-icons/md";
import { navigationRoutes } from "@/configs/navigation.config/navigationRoutes";
import { fetchResetRaiseHand } from "@/components/cm-working/transcriptions/service/raiseHandApi";
import {
  useFriendHasUnread,
  useFriendUnreadCount,
} from "@/hooks/useFriendUnreadCount";
import { useCurrentUser } from "@/entities/User/service/userService";
import { usePermissions } from "@/hooks/usePermissions";
import { PermissionCode } from "@/@types/users";
import { formatMilliSeconds } from "@/utils/formatTime";

type Props = {
  className?: string;
  callId?: string;
  avatarSize?: number;
  avatarUrl: string;
  fullname: string;
  agentId?: string;
  raiseHand?: TRaiseHand;
  statusChangedTime?: number;
  isAgentOnline?: boolean;
  onAvatarClick?: () => void;
};

function CallerInfo({
  className,
  callId,
  avatarSize,
  avatarUrl,
  fullname,
  agentId,
  raiseHand,
  statusChangedTime,
  isAgentOnline,
  onAvatarClick,
}: Props) {
  const { t } = useTranslation();
  const { data: currentUser } = useCurrentUser();
  const { hasPermission } = usePermissions();
  const { openChat } = useChatUI();

  const unreadCount = useFriendUnreadCount(agentId || "");
  const hasUnread = useFriendHasUnread(agentId || "");
  const hasLiveChatPermission =
    hasPermission(PermissionCode.LIVE_CHAT) && currentUser?.id !== agentId;

  const handleOpenChatBox = () => {
    if (agentId) {
      openChat(agentId);
    }
  };

  const handleNavigateToSilentMonitoring = () => {
    if (callId && raiseHand) {
      window.open(navigationRoutes.silentMonitoringDetail(callId), "_blank");

      if (raiseHand?.isActive || raiseHand?.count > 0) {
        fetchResetRaiseHand(callId);
      }
    }
  };

  return (
    <div className={cn("flex justify-between w-full gap-2", className)}>
      <div className="flex gap-2">
        <CallAvatar
          avatarSize={avatarSize}
          avatarUrl={avatarUrl}
          fallback={fullname}
          onAvatarClick={onAvatarClick}
          isAgentOnline={isAgentOnline}
        />
        <div id="agent-info" className="">
          <p className="text-dark-text-primary text-[13px] font-medium mb-[2px]">
            {fullname}
          </p>
          <div className="flex flex-wrap gap-1 text-[11px] text-dark-text-secondary">
            <span>
              {isAgentOnline
                ? t("seatingManagement.onlineTime")
                : t("seatingManagement.offlineTime")}
              :
            </span>
            <span>
              {formatMilliSeconds(
                statusChangedTime,
                "yyyy/MM/dd HH:mm"
              )}
            </span>
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        {
          currentUser?.id !== agentId &&
          <CustomTooltip title={t("seatingManagement.raiseHand")}>
            <button
              className={cn(
                "relative w-7 h-7 flex items-center justify-center rounded-full",
                raiseHand?.isActive ? "bg-[#1465FF0D]" : "bg-[#F4F4F5]"
              )}
              onClick={handleNavigateToSilentMonitoring}
            >
              <MdWavingHand
                className={cn(
                  "w-4 h-4",
                  raiseHand?.isActive ? "text-blue-primary" : "text-[#18181BB2]"
                )}
              />
              {(raiseHand?.count ?? 0) > 0 && (
                <div
                  className={cn(
                    "absolute -top-[2px] -right-1 text-[10px] text-white w-4 h-4 rounded-full bg-[#EF4444] border border-white flex items-center justify-center",
                    (raiseHand?.count ?? 0) > 10 && "w-5"
                  )}
                >
                  {(raiseHand?.count ?? 0) > 10 ? "10+" : raiseHand?.count}
                </div>
              )}
            </button>
          </CustomTooltip>
        }
        {hasLiveChatPermission && (
          <CustomTooltip title={t("seatingManagement.messageTitle")}>
            <button
              className={cn(
                "relative w-7 h-7 flex items-center justify-center rounded-full",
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
                    (unreadCount ?? 0) > 10 && "w-5"
                  )}
                >
                  {(unreadCount ?? 0) > 10 ? "10+" : unreadCount}
                </div>
              )}
            </button>
          </CustomTooltip>
        )}
      </div>
    </div>
  );
}

export default CallerInfo;
