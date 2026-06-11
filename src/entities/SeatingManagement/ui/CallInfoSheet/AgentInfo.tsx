import { useTranslation } from "react-i18next";
import { IoChatbubbleSharp } from "react-icons/io5";
import { cn } from "@/lib/utils";

import CustomTooltip from "@/components/template/CustomTooltip";
import { useChatUI } from "@/contexts/ChatUIContext";
import CallAvatar from "../CallAvatar";
import GenesysStatus from "@/components/template/GenesysStatus";
import {
  useFriendHasUnread,
  useFriendUnreadCount,
} from "@/hooks/useFriendUnreadCount";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import DurationCall from "@/entities/PresentationManagement/ui/components/DurationCall";
import { useCurrentUser } from "@/entities/User/service/userService";
import { usePermissions } from "@/hooks/usePermissions";
import { PermissionCode } from "@/@types/users";

type Props = {
  className?: string;
  agentData?: User;
  agentId?: string;
  holdStatus?: "hold" | "unhold";
  genesysStatus?: string;
  currentGenesysStatus?: TCurrentGenesysStatus;
  onOpenMessage?: () => void;
  isAgentOnline?: boolean;
};

function AgentInfo({
  className,
  agentData,
  genesysStatus,
  currentGenesysStatus,
  holdStatus,
  agentId,
  onOpenMessage,
  isAgentOnline,
}: Props) {
  const { t } = useTranslation();
  const { openChat } = useChatUI();
  const { data: currentUser } = useCurrentUser();
  const { hasPermission } = usePermissions();

  const hasLiveChatPermission =
    hasPermission(PermissionCode.LIVE_CHAT) && currentUser?.id !== agentId;

  const unreadCount = useFriendUnreadCount(agentId || "");
  const hasUnread = useFriendHasUnread(agentId || "");

  const handleOpenChatBox = () => {
    if (onOpenMessage) {
      onOpenMessage();
    }
    if (agentId) {
      openChat(agentId);
    }
  };

  return (
    <div className={cn("flex justify-between w-full", className)}>
      <div className="flex gap-2">
        <CallAvatar
          avatarSize={11}
          avatarUrl={agentData?.avatarUrl || ""}
          fallback={`${agentData?.firstName} ${agentData?.lastName}`}
          isAgentOnline={isAgentOnline}
        />
        <div id="agent-info" className="">
          <p className="text-dark-text-primary text-base font-medium mb-2">
            {`${agentData?.firstName} ${agentData?.lastName}`}
          </p>
          <div className="flex flex-col text-xs space-y-1">
            <div className="flex gap-1">
              <p className="whitespace-nowrap">
                {t("seatingManagement.callSheet.agentId")}:
              </p>
              <p className="line-clamp-1 text-black">{agentData?.refId || agentData?.email}</p>
            </div>
            <div className="flex gap-1">
              <p className="whitespace-nowrap">
                {t("seatingManagement.callSheet.status")}:
              </p>
              {genesysStatus === genesysStatusDataList.idle ? (
                <div className="flex items-center">
                  <GenesysStatus
                    className="text-black text-xs mr-1"
                    status={genesysStatus || genesysStatusDataList.offline}
                  />
                  (
                  <DurationCall
                    className="text-blue-primary font-medium"
                    start={currentGenesysStatus?.timestamp}
                    state="in-call"
                  />
                  )
                </div>
              ) : (
                <GenesysStatus
                  className="text-black text-xs"
                  status={genesysStatus || genesysStatusDataList.offline}
                  holdStatus={holdStatus}
                />
              )}
            </div>
            <div className="flex gap-1">
              <p className="whitespace-nowrap">
                {t("seatingManagement.callSheet.device")}:
              </p>
              <p className="line-clamp-1 text-black truncate">{agentData?.extension}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        {hasLiveChatPermission && (
          <CustomTooltip title={t("seatingManagement.messageTitle")}>
            <button
              className="relative w-7 h-7 flex items-center justify-center bg-[#F4F4F5] rounded-full"
              onClick={handleOpenChatBox}
            >
              <IoChatbubbleSharp className="text-[#18181BB2] w-4 h-4" />
              {hasUnread && (
                <div
                  className={cn(
                    "absolute -top-[2px] -right-1 text-[10px] text-white w-4 h-4 rounded-full bg-[#EF4444] border border-white",
                    unreadCount > 10 && "w-5"
                  )}
                >
                  {unreadCount > 10 ? "10+" : unreadCount}
                </div>
              )}
            </button>
          </CustomTooltip>
        )}
      </div>
    </div>
  );
}

export default AgentInfo;
