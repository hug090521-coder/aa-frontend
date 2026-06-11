import { CiMonitor } from "react-icons/ci";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/shadcn/avatar";
import { cn } from "@/lib/utils";
import { FaPhoneSlash } from "react-icons/fa6";
import { LuExternalLink, LuMessageSquare } from "react-icons/lu";
import { Tooltip } from "@/components/ui";
import { MdWavingHand } from "react-icons/md";
import {
  AlarmClockOff,
  PhoneIncoming,
  PhoneOutgoing,
  Signal,
} from "lucide-react";
import Anonymous from "@/assets/svg/Anonymous";
import { RxDesktop } from "react-icons/rx";
import {
  getAvatarFallback,
  AVATAR_FALLBACK_SMALL_CLASSES,
} from "@/utils/avatar";
import Warning from "@/assets/svg/Warning";
import { Link } from "react-router-dom";
import { useEffect, useState, memo } from "react";
import CallInfoSheet from "@/entities/SeatingManagement/ui/CallInfoSheet/CallInfoSheet";
import { CALL_STATUS } from "@/entities/CallHistory/types";
import GenesysStatus from "@/components/template/GenesysStatus";
import { navigationRoutes } from "@/configs/navigation.config/navigationRoutes";
import { useChatUI } from "@/contexts/ChatUIContext";
import { HOLD_STATUS } from "@/entities/SeatingManagement/constant/call";
import { Button } from "@/components/shadcn/button";
import DurationCall from "../components/DurationCall";
import useTranslation from "@/utils/hooks/useTranslation";
import {
  useFriendHasUnread,
  useFriendUnreadCount,
} from "@/hooks/useFriendUnreadCount";
import { useCallSocketContext } from "@/providers/context/UseCallSocketContext";
import { fetchResetRaiseHand } from "@/components/cm-working/transcriptions/service/raiseHandApi";
import { fetchResetAlert } from "@/entities/SeatingManagement/service/alertService";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import { useCurrentUser } from "@/entities/User/service/userService";
import { usePermissions } from "@/hooks/usePermissions";
import { PermissionCode } from "@/@types/users";

const PresentCard = ({ status, user, extension, userInCall }: PresentCard) => {
  const { t } = useTranslation();
  const { data: currentUser } = useCurrentUser();
  const { hasPermission } = usePermissions();
  const {
    alertInCall: { getRaiseHandByCallId, getAlertListByAgentId },
  } = useCallSocketContext();
  const raiseHand = getRaiseHandByCallId(userInCall?.id);
  const alertList = getAlertListByAgentId(user?.id);
  const isWarning = (alertList?.currentAlert?.length ?? 0) > 0;

  const { openChat } = useChatUI();
  const [openInfoSheet, setOpenInfoSheet] = useState(false);

  const [callStatus, setCallStatus] = useState<
    TCurrentCallStatus | undefined
  >();
  const unreadCount = useFriendUnreadCount(user?.id || "");
  const hasUnread = useFriendHasUnread(user?.id || "");
  const hasLiveChatPermission =
    hasPermission(PermissionCode.LIVE_CHAT) && currentUser?.id !== user?.id;

  useEffect(() => {
    setCallStatus({
      warningLabel: userInCall?.warningLabel || [],
      customerEmotion: userInCall?.customerEmotion,
      callId: userInCall?.id || "",
      callNumber: userInCall?.phone,
      state: userInCall?.status || "end-call",
      hold: {
        status: userInCall?.holdStatus || "unhold",
        duration: userInCall?.holdDuration || 0,
        times: userInCall?.holdTimes || [],
      },
      direction: userInCall?.type,
      startTime: userInCall?.createdAt,
      bannedKeywords: userInCall?.bannedKeywords || [],
      lastCallTime: user?.lastCallTime  || 0,
      agentId: user?.id || "",
    });
  }, [userInCall, user]);

  const handleOpenSheet = () => {
    setOpenInfoSheet(true);
  };

  const handleOpenChatBox = () => {
    if (user) {
      openChat(user.id);
    }
  };

  return (
    <div className="relative w-[130px] h-[138px] border border-[#E4E4E7] rounded-lg bg-black overflow-hidden text-[8px]">
      {status !== "isAnonymous" && userInCall?.type !== undefined && (
        <div
          className={cn(
            "absolute top-[5px] right-[5px] rounded-full p-[6px] bg-[#FB923C] text-white",
            userInCall?.type === "Callout" && "bg-[#305CAF]",
            userInCall?.holdStatus === HOLD_STATUS.CHANNEL_HOLD &&
              "bg-[#EB4441]"
          )}
        >
          {userInCall?.holdStatus === HOLD_STATUS.CHANNEL_HOLD ? (
            <AlarmClockOff size={10} />
          ) : userInCall?.type === "Callout" ? (
            <PhoneOutgoing size={10} />
          ) : (
            <PhoneIncoming size={10} />
          )}
        </div>
      )}
      <div className="flex flex-col h-full">
        <div className="flex-1 px-1 flex gap-1 items-center text-white">
          <CiMonitor />
          <p className="truncate">{extension}</p>
        </div>
        <div
          className={cn(
            "h-[116px] bg-white border border-[#E4E4E7] rounded-lg p-2 flex flex-col items-center justify-between cursor-auto",
            status === "isBlank" && "bg-[#C4C4C4]",
            isWarning && "border-2 border-[#EB4441]"
          )}
        >
          {(status === CALL_STATUS.IN_CALL || status === "end-call") && (
            <>
              <div
                className={cn(
                  "flex gap-[6px] items-center",
                  status === "end-call" && "flex-col"
                )}
              >
                <Avatar
                  className="hover:opacity-60 w-6 h-6 border border-[#E4E4E7] cursor-pointer"
                  onClick={handleOpenSheet}
                >
                  <AvatarImage
                    src={user?.avatarUrl || ""}
                    alt="avatar"
                    className={cn("transition-opacity duration-200")}
                  />
                  <AvatarFallback className={AVATAR_FALLBACK_SMALL_CLASSES}>
                    {getAvatarFallback(`${user?.firstName} ${user?.lastName}`)}
                  </AvatarFallback>
                </Avatar>
                <div
                  className={cn(
                    status === CALL_STATUS.IN_CALL
                      ? "max-w-[83.2px]"
                      : "max-w-[113px]"
                  )}
                >
                  <Tooltip
                    title={`${user?.firstName} ${user?.lastName}`}
                    className="text-[8px]"
                  >
                    <p className="text-[10px] text-center text-black truncate">
                      {`${user?.firstName} ${user?.lastName}`}
                    </p>
                  </Tooltip>
                  {status === CALL_STATUS.IN_CALL && userInCall ? (
                    <div className="flex gap-1">
                      <Signal size={10} />
                      <DurationCall
                        holdTimes={userInCall.holdTimes}
                        holdStatus={userInCall.holdStatus}
                        start={userInCall.createdAt}
                        state={userInCall.status}
                        end={userInCall.end}
                        className="text-blue-primary font-semibold text-[8px]"
                      />
                    </div>
                  ) : (
                    <div className="text-dark-text-secondary flex gap-1 items-center justify-center">
                      <FaPhoneSlash strokeWidth={40} fill="white" />
                      <GenesysStatus
                        className="text-[8px] text-dark-text-secondary"
                        status={
                          user?.statusGenesys || genesysStatusDataList.offline
                        }
                        holdStatus={userInCall?.holdStatus}
                      />
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-[6px] text-black">
                <div
                  className={cn(
                    "w-8 h-8 border-[3px] border-[#F4F4F5] rounded-full flex justify-center items-center",
                    isWarning && "border-[#EB4441]"
                  )}
                >
                  {isWarning && <Warning />}
                </div>
                <Button
                  variant={"ghost"}
                  className={cn(
                    "relative w-8 h-8 border-[3px] p-0 border-[#F4F4F5] rounded-full hover:bg-none",
                    status === CALL_STATUS.IN_CALL && "bg-[#F4F4F5]",
                    raiseHand?.isActive &&
                      "text-blue-primary bg-[#1465FF]/5 border-[#1465FF]/5"
                  )}
                  disabled={status === "end-call"}
                  onClick={() => {
                    if (userInCall) {
                      if (raiseHand && raiseHand?.count > 0) {
                        fetchResetRaiseHand(userInCall.id);
                      }
                      window.open(
                        navigationRoutes.silentMonitoringDetail(userInCall.id),
                        "_blank"
                      );
                    }
                  }}
                >
                  <MdWavingHand size={16} />
                  {(raiseHand?.count ?? 0) > 0 && (
                    <div
                      className={cn(
                        "absolute -top-[6px] -right-[6px] w-[14px] h-[14px] flex justify-center items-center bg-[#EF4444] text-white rounded-full text-[8px] font-semibold border-2 border-white box-content",
                        (raiseHand?.count ?? 0) > 10 && "w-[16px]"
                      )}
                    >
                      {(raiseHand?.count ?? 0) > 10 ? "10+" : raiseHand?.count}
                    </div>
                  )}
                </Button>
                <div
                  className={cn(
                    "relative w-8 h-8 border-[3px] border-[#F4F4F5] rounded-full flex items-center justify-center",
                    hasLiveChatPermission && "border-none"
                  )}
                >
                  {hasLiveChatPermission && (
                    <Button
                      variant={"ghost"}
                      className="size-full p-0 rounded-full bg-[#F4F4F5]"
                      onClick={handleOpenChatBox}
                    >
                      <LuMessageSquare size={16} fill="currentColor" />
                      {hasUnread && (
                        <div
                          className={cn(
                            "absolute -top-[6px] -right-[6px] w-[14px] h-[14px] flex items-center justify-center bg-[#EF4444] text-white rounded-full text-[8px] font-semibold border-2 border-white box-content",
                            unreadCount > 10 && "w-[16px]"
                          )}
                        >
                          {unreadCount > 10 ? "10+" : unreadCount}
                        </div>
                      )}
                    </Button>
                  )}
                </div>
              </div>
              {status === CALL_STATUS.IN_CALL && userInCall && (
                <Link
                  to={navigationRoutes.silentMonitoringDetail(userInCall.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-primary text-[10px] font-medium flex justify-center items-center gap-2 w-full h-7 rounded-md border border-[#E4E4E7] cursor-pointer"
                  onClick={() => {
                    if (
                      (alertList?.currentAlert &&
                        alertList.currentAlert.length > 0)
                    ) {
                      fetchResetAlert(userInCall.agentId);
                    }
                    if (raiseHand && raiseHand?.count > 0) {
                      fetchResetRaiseHand(userInCall.id);
                    }
                  }}
                >
                  <span>{t("settingSeatMap.seatMap.details")}</span>
                  <LuExternalLink />
                </Link>
              )}
            </>
          )}
          {status === "isAnonymous" && (
            <div className="h-full flex flex-col gap-2 justify-center items-center">
              <div className="w-10 h-10 rounded-full flex justify-center items-center bg-[#F4F4F5]">
                <Anonymous />
              </div>
              <p className="text-[10px] font-medium text-[#09090B]">
                {t("settingSeatMap.seatMap.anonymous")}
              </p>
            </div>
          )}
          {status === "isBlank" && (
            <div className="h-full flex flex-col gap-2 justify-center items-center">
              <div className="w-10 h-10 rounded-full bg-[#FFFFFF] flex justify-center items-center text-blue-primary">
                <RxDesktop size={21} />
              </div>
              <p className="text-[10px] font-medium text-[#09090B]">
                {t("settingSeatMap.seatMap.notUsed")}
              </p>
            </div>
          )}
        </div>
      </div>
      <CallInfoSheet
        open={openInfoSheet}
        agentData={user}
        callStatus={callStatus}
        onOpen={setOpenInfoSheet}
      />
    </div>
  );
};

export default memo(PresentCard);
