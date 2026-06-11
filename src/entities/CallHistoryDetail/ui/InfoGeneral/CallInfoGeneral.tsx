import truncate from "lodash/truncate";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/shadcn/avatar";
import { ScrollArea } from "@/components/shadcn/scroll-area";
import { LuPersonStanding, LuPhone, LuSmilePlus } from "react-icons/lu";
import { RxCardStackMinus } from "react-icons/rx";
import { LuPhoneCall } from "react-icons/lu";
import { FiPhone } from "react-icons/fi";
import { type Call } from "@/entities/Call/types";
import { FaRegClock } from "react-icons/fa6";
import { FaSignal } from "react-icons/fa6";
import { CallInfoItem } from "./CallInfoItem";
import { CallTypeView } from "@/entities/CallHistory/ui/components/CallTypeView";
import { formatDatetimeAndHour, secondsToHhMmSs, secondsToMmSs } from "@/lib/utils";
import { TbMessageCircleOff } from "react-icons/tb";
import CustomTooltip from "@/components/template/CustomTooltip";
import useTranslation from "@/utils/hooks/useTranslation";
import { getAvatarFallback, AVATAR_FALLBACK_CLASSES } from "@/utils/avatar";
import GenderCustomerView from "@/entities/CallHistory/ui/components/GenderCustomerView";
import { Tooltip } from "@/components/ui";
import { EmotionCustomerTrend } from "@/entities/CallHistory/ui/components/EmotionCustomerTrend";
import { Button } from "@/components/shadcn/button";
import { IoClose } from "react-icons/io5";

type Props = {
  callDetail?: Call;
  onClose: () => void
};

function CallInfoGeneral({ callDetail, onClose }: Props) {
  const { t } = useTranslation();

  return (
    <div className="h-full border rounded-md bg-white overflow-hidden">
      <div className="h-[52px] flex items-center justify-between p-2 2xl:p-4 border-b">
        <div className="flex items-center gap-2">
          <LuPhone className="w-4 h-4 text-dark-text-primary" />
          <span className="text-dark-text-primary font-semibold text-sm">
            {t("callHistoryDetail.callInfo.title")}
          </span>
        </div>
        <Button variant="secondary" size="icon" className="size-8" onClick={onClose}>
          <IoClose />
        </Button>
      </div>
      <ScrollArea className="h-[calc(100%-52px)] px-2 2xl:px-4 py-3">
        <div className="space-y-[10px]">
          <div className="flex items-center justify-between border rounded-md p-2.5">
            <div className="flex items-center gap-2">
              <Avatar className="w-8 h-8">
                <AvatarImage
                  src={callDetail?.agent?.avatarUrl || ""}
                  alt="user avatar"
                />
                <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
                  {getAvatarFallback(
                    `${callDetail?.agent?.firstName || ""} ${callDetail?.agent?.lastName || ""}`
                  )}
                </AvatarFallback>
              </Avatar>
              <span className="font-semibold text-sm text-dark-text-primary">
                {callDetail?.agent ? `${callDetail.agent?.firstName ?? ''} ${callDetail.agent?.lastName ?? ''}`: t('callHistoryDetail.undetermined')}
              </span>
            </div>
            <Tooltip
              title={callDetail?.agent?.refId || callDetail?.agent?.email || ""}
              wrapperClass="flex gap-1 items-center text-[13px] 2xl:max-w-44 xl:max-w-36 max-w-32"
            >
              <span className="text-dark-text-secondary whitespace-nowrap">
                {t("callHistoryDetail.agentId")}:
              </span>
              <span className="truncate">{callDetail?.agent?.refId || callDetail?.agent?.email}</span>
            </Tooltip>
          </div>
          <div className="h-[calc(100%-78px)] flex flex-col gap-3 pt-1">
            <CallInfoItem
              label={t("callHistoryDetail.callInfo.id")}
              icon={<RxCardStackMinus />}
              rawContent={callDetail?.id || ""}
              content={
                <CustomTooltip title={callDetail?.id}>
                  <p className="truncate">
                    {truncate(callDetail?.id || "", {
                      length: 18,
                      omission: "...",
                    })}
                  </p>
                </CustomTooltip>
              }
              btnCopy
            />
            <CallInfoItem
              label={t("callHistoryDetail.callInfo.direction")}
              icon={<LuPhoneCall />}
              content={<CallTypeView type={callDetail?.type || ""} />}
            />
            <hr />
            <CallInfoItem
              label={t("callHistoryDetail.callInfo.phoneNumber")}
              icon={<FiPhone />}
              rawContent={callDetail?.phone || ""}
              content={callDetail?.phone || ""}
              btnCopy
            />
            <CallInfoItem
              label={t("callHistoryDetail.callInfo.gender")}
              icon={<LuPersonStanding />}
              content={<GenderCustomerView gender={callDetail?.gender || ""} />}
            />
            <CallInfoItem
              label={t("callHistoryDetail.callInfo.startTime")}
              icon={<FaRegClock />}
              content={formatDatetimeAndHour(callDetail?.start || undefined)}
            />
            <CallInfoItem
              label={t("callHistoryDetail.callInfo.duration")}
              icon={<FaSignal />}
              content={
                <span className="text-sm font-semibold text-blue-600">
                  {callDetail?.duration
                    ? secondsToHhMmSs(callDetail.duration)
                    : "00:00"}
                </span>
              }
            />
            <CallInfoItem
              label={`${t("callHistoryDetail.callInfo.holdTimeQuantity")} (${t("callHistoryDetail.callInfo.holdTimeTotal")})`}
              icon={<TbMessageCircleOff />}
              content={
                <span className="text-[13px]">
                  {callDetail?.holdTimes?.length || 0} (
                  {Math.floor(callDetail?.holdDuration || 0)}{t('seatingManagement.callSheet.holdDurationUnit')})
                </span>
              }
            />
            <hr />
            <CallInfoItem
              label={t("callHistoryDetail.callInfo.emotionTrend")}
              icon={<LuSmilePlus />}
              content={<EmotionCustomerTrend emotion={callDetail?.emotion} />}
              // content={<CustomerEmotion emotionData={callDetail?.customerEmotion}/>}
            />
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

export default CallInfoGeneral;
