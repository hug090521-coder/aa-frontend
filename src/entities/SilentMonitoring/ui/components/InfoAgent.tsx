import { useEffect, useMemo, useState } from "react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/shadcn/avatar";
import { MdOutlineChatBubble } from "react-icons/md";

import { useChatUI } from "@/contexts/ChatUIContext";
import { useFriendUnreadCount } from "@/hooks/useFriendUnreadCount";
import { useCurrentUser } from "@/entities/User/service/userService";
import { usePermissions } from "@/hooks/usePermissions";
import useTranslation from "@/utils/hooks/useTranslation";
import { AVATAR_FALLBACK_CLASSES, getAvatarFallback } from "@/utils/avatar";
import { secondsToMmSs } from "@/lib/utils";
import { MessageCountView } from "./InfoAgent/MessageCountView";
import { InfoAgentItem } from "./InfoAgent/InfoAgentItem";
import { CallTypeView } from "@/entities/CallHistory/ui/components/CallTypeView";
import { type Call } from "@/entities/Call/types";
import { getFullname } from "@/entities/UserGroup/util/util";
import { type HoldState } from "../../types";
import { PermissionCode } from "@/@types/users";
import DurationCall from "@/entities/PresentationManagement/ui/components/DurationCall";
import CustomerEmotion from "@/entities/SeatingManagement/ui/CustomerEmotion";

type Props = {
  call: Call;
  endCall: boolean;
  holdState: HoldState;
  customerEmotion: CustomerEmotion | undefined;
};

export const InfoAgent = ({
  call,
  endCall,
  holdState,
  customerEmotion,
}: Props) => {
  const { t } = useTranslation();
  const { data: currentUser } = useCurrentUser();
  const { hasPermission } = usePermissions();
  const unreadCount = useFriendUnreadCount(call.agentId || "");
  const { holdStatus, holdTimes } = holdState;
  const { openChat } = useChatUI();

  const [duration, setDuration] = useState<number>(call?.duration ?? 0);

  const hasLiveChatPermission =
    hasPermission(PermissionCode.LIVE_CHAT) && currentUser?.id !== call.agentId;
  const fullname = useMemo(() => {
    return getFullname(
      call.agent?.firstName ?? "",
      call.agent?.lastName ?? "",
      call.agent?.email ?? ""
    );
  }, [call]);

  // const IconEmotionCustomer = useMemo(() => {
  //   if (!showEmotionNegativeCustomer) {
  //     return <span className="text-black text-xs">N/A</span>;
  //   }
  //   return (
  //     <span className="flex items-center">
  //       <TbMoodAngryFilled className="text-red-600" size={16} />
  //       <FiChevronsUp className="text-red-600" />
  //     </span>
  //   );
  // }, [showEmotionNegativeCustomer]);

  useEffect(() => {
    if (!endCall) {
      const interval = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [endCall]);

  useEffect(() => {
    if (call?.start && !call?.end) {
      const durationSeconds =
        (new Date().getTime() - new Date(call.start).getTime()) / 1000;
      setDuration(durationSeconds);
    }
  }, [call]);

  return (
    <div className="flex flex-col border border-gray-200 rounded-md gap-2.5 p-2">
      <div className="flex items-center justify-between ">
        <div className="flex gap-1.5 items-center">
          <Avatar className="w-5 h-5">
            <AvatarImage src={call.agent?.avatarUrl || ""} alt="user avatar" />
            <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
              {getAvatarFallback(fullname)}
            </AvatarFallback>
          </Avatar>
          <span className="font-semibold text-xs text-dark-text-primary">
            {fullname}
          </span>
        </div>
        {
          hasLiveChatPermission ?
            <button
              onClick={() => openChat(call.agentId)}
              className="relative p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
            >
              <MdOutlineChatBubble className="text-black text-lg" />
              <MessageCountView count={unreadCount} />
            </button>
           :
            <div className=""></div>
        }
      </div>
      <InfoAgentItem
        icon={<CallTypeView type={call.type || ""} />}
        value={
          <span className="font-semibold text-black ml-1">{call.phone}</span>
        }
        btnCopy
        rawContent={call.phone}
      />
      <div className="flex items-center justify-between">
        <InfoAgentItem
          label={t("silentMonitoring.infoAgent.duration")}
          value={
            <span className="font-semibold text-primary ml-1">
              {
                endCall ? (
                  secondsToMmSs(duration)
                ) : (
                  <DurationCall
                    holdTimes={holdTimes}
                    holdStatus={holdStatus as 'hold' | 'unhold' | undefined}
                    start={new Date(call.createdAt).getTime() || 0}
                    state={call.status as "in-call" | "end-call"}
                    end={call.end ? new Date(call.end).getTime() : undefined}
                  />
                )
              }
            </span>
          }
        />
        <div className="w-full flex items-center justify-end gap-1">
          <span className="text-xs text-gray-500">{t("silentMonitoring.infoAgent.emotionCustomer")}:</span>
          {/* {IconEmotionCustomer} */}
          <CustomerEmotion emotionData={customerEmotion} />
        </div>
      </div>
    </div>
  );
};
