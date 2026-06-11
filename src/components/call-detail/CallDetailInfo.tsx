import { useTranslation } from "react-i18next";
import { Separator } from "../shadcn/separator";
import { LuClock, LuCopy, LuSignalHigh } from "react-icons/lu";
import { RxCardStackMinus } from "react-icons/rx";
import truncate from "lodash/truncate";

import { formatMilliSeconds } from "@/utils/formatTime";
import CustomTooltip from "../template/CustomTooltip";
import { CALL_STATUS, CALL_TYPE } from "@/entities/CallHistory/types";
import { getIconCallByStatus } from "@/constants/call.constant";
import { Button } from "../shadcn/button";
import { Link } from "react-router-dom";
import {
  AlarmClockOff,
  Download,
  PhoneCall,
  PhoneOff,
  ScanText,
  SmilePlus,
} from "lucide-react";
import { TbPhonePause } from "react-icons/tb";
import { Badge } from "../shadcn/badge";
import { HOLD_STATUS } from "@/entities/SeatingManagement/constant/call";
import { useEffect, useRef, useState } from "react";
import DurationCall from "@/entities/PresentationManagement/ui/components/DurationCall";
import { type HoldState } from "@/entities/SilentMonitoring/types";
import {
  getHoldDuration,
  getHoldingDuration,
  getHoldTotal,
} from "@/utils/holdTimeCaculation";
import { InfoCallItem } from "@/entities/SilentMonitoring/ui/components/InfoCall/InfoCallItem";
import { cn, secondsToMmSs } from "@/lib/utils";
import { navigationRoutes } from "@/configs/navigation.config/navigationRoutes";
import CustomerEmotion from "@/entities/SeatingManagement/ui/CustomerEmotion";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import { fetchResetRaiseHand } from "../cm-working/transcriptions/service/raiseHandApi";
import { fetchResetAlert } from "@/entities/SeatingManagement/service/alertService";
import { useCallSocketContext } from "@/providers/context/UseCallSocketContext";
import { useToast } from "@/hooks/use-toast";
import { onCopyText } from "@/utils/util";

interface Props {
  callStatus?: TCurrentCallStatus;
  genesysStatus?: string;
  statusChangedTime?: number;
  isAgentOnline?: boolean;
}

function CallDetailInfo({
  callStatus,
  genesysStatus,
  statusChangedTime,
  isAgentOnline,
}: Props) {
  const { t } = useTranslation();
  const { toast } = useToast();

  const statusForIcon =
    callStatus?.hold?.status === HOLD_STATUS.CHANNEL_HOLD
      ? callStatus.hold.status
      : callStatus?.direction || (CALL_TYPE.CALLIN as TDirectionCall);
  const { icon: DirectionIcon } = getIconCallByStatus(statusForIcon);

  const [holdState, setHoldState] = useState<HoldState>({
    holdStatus: "",
    holdingDuration: 0,
    holdDuration: 0,
    holdTotal: 0,
  });
  const [holdingTime, setHoldingTime] = useState<number>(
    holdState.holdingDuration
  );
  const intervalRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const {
    alertInCall: { getRaiseHandByCallId, getAlertListByAgentId },
  } = useCallSocketContext();
  const raiseHand = getRaiseHandByCallId(callStatus?.callId);
  const alertList = getAlertListByAgentId(callStatus?.agentId);
  useEffect(() => {
    if (callStatus?.state === "end-call") {
      setHoldingTime(0);
      clearInterval(intervalRef.current);
      return;
    }
    if (holdState.holdStatus === HOLD_STATUS.CHANNEL_HOLD) {
      if (!intervalRef.current) {
        intervalRef.current = setInterval(() => {
          setHoldingTime((prev) => prev + 1);
        }, 1000);
      }
    }
    if (holdState.holdStatus === HOLD_STATUS.CHANNEL_UNHOLD) {
      clearInterval(intervalRef.current);
      intervalRef.current = undefined;
      setHoldingTime(0);
    }

    return () => {
      clearInterval(intervalRef.current);
    };
  }, [callStatus?.state, holdState.holdStatus]);

  useEffect(() => {
    setHoldingTime(holdState.holdingDuration);
  }, [holdState.holdingDuration]);

  useEffect(() => {
    const status = callStatus?.hold.status;
    const holdTimes = callStatus?.hold.times;
    if (status && Array.isArray(holdTimes)) {
      setHoldState((prev) => ({
        ...prev,
        ...(status === HOLD_STATUS.CHANNEL_UNHOLD && {
          holdDuration: getHoldDuration(holdTimes),
        }),
        holdStatus: status,
        holdingDuration: 0,
        holdTotal: getHoldTotal(holdTimes),
      }));
    }
  }, []);

  useEffect(() => {
    const status = callStatus?.hold.status;
    const holdTimes = callStatus?.hold.times;
    setHoldState({
      holdStatus: status ?? "",
      holdDuration: getHoldDuration(holdTimes ?? []),
      holdingDuration: getHoldingDuration(holdTimes ?? []),
      holdTotal: getHoldTotal(holdTimes ?? []),
    });
  }, [callStatus]);

  const handleOpenSilentMonitoring = async (agentId: string) => {
    if (
      ((alertList && alertList.currentAlert.length > 0) ||
        raiseHand?.isActive) &&
      callStatus
    ) {
      fetchResetRaiseHand(callStatus.callId);
    }
    fetchResetAlert(agentId);
  };
  return (
    <div className="rounded-lg border p-3 flex flex-col gap-2">
      <div
        className={cn(
          "border  pl-3 h-10 rounded-lg flex items-center justify-between",
          (callStatus?.state === CALL_STATUS.IN_CALL ||
            genesysStatus === genesysStatusDataList.afterCallWork) &&
            "bg-[#008C3F0D]"
        )}
      >
        {callStatus?.state === CALL_STATUS.IN_CALL ||
        genesysStatus === genesysStatusDataList.afterCallWork ? (
          <div className="flex items-center gap-2">
            <div className="text-[#008C3F] flex items-center gap-1">
              <DirectionIcon size={12} />
              <p className="text-[13px] font-normal">
                {callStatus?.direction === CALL_TYPE.CALLIN
                  ? t("common.inbound")
                  : t("common.outbound")}
                :
              </p>
            </div>
            <p className="font-semibold text-sm">{callStatus?.callNumber}</p>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <PhoneOff size={12} />
            <p className="text-sm font-medium text-black">
              {t("seatingManagement.callSheet.noCall")}
            </p>
          </div>
        )}
        {callStatus?.callNumber && (
          <Button
            onClick={() =>
              onCopyText(callStatus?.callNumber || "", toast, t)
            }
            className="w-7 h-7 center shrink-0 text-black"
            variant={"ghost"}
          >
            <LuCopy size={16} />
          </Button>
        )}
      </div>
      <div className="flex justify-between items-center border bg-[rgba(20,101,255,0.05)] px-3 h-10 rounded-lg">
        {callStatus?.state === CALL_STATUS.IN_CALL ||
        genesysStatus === genesysStatusDataList.afterCallWork ? (
          <div className="flex items-center gap-2">
            <div className="text-[#71717A] flex items-center gap-1">
              <LuSignalHigh size={12} />
              <p className="text-[13px] font-normal">
                {t("seatingManagement.callSheet.duration")}:
              </p>
            </div>
            <p className="font-semibold text-sm text-[#1465FF] w-[62px]">
              {callStatus &&
              (callStatus?.state === CALL_STATUS.IN_CALL ||
                genesysStatus === genesysStatusDataList.afterCallWork) ? (
                <DurationCall
                  start={callStatus?.startTime}
                  end={callStatus?.lastCallTime}
                  holdStatus={callStatus.hold.status}
                  holdTimes={callStatus.hold.times}
                  state={callStatus.state}
                />
              ) : (
                "N/A"
              )}
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <div className="text-[#71717A] flex items-center gap-1">
              <Download size={12} className="-rotate-90" />
              <p className="text-[13px] font-normal">
                {isAgentOnline
                  ? t("seatingManagement.onlineTime")
                  : t("seatingManagement.offlineTime")}
                :
              </p>
            </div>
            <p className="font-semibold text-sm text-[#71717A]">
              {formatMilliSeconds(statusChangedTime, "yyyy/MM/dd HH:mm")}
            </p>
          </div>
        )}
        {callStatus && callStatus.state === "in-call" && (
          <Link
            to={navigationRoutes.silentMonitoringDetail(callStatus.callId)}
            target="_blank"
            rel="noopener noreferrer"
            className="pr-0 text-blue-primary"
            onClick={() => handleOpenSilentMonitoring(callStatus.agentId)}
          >
            <span className="flex items-center justify-center gap-1 text-[13px] underline">
              {t("seatingManagement.callDetailsTitle")}
            </span>
          </Link>
        )}
      </div>
      {callStatus?.state === "end-call" &&
        genesysStatus !== genesysStatusDataList.afterCallWork && (
          <div className="flex justify-between items-center border bg-[rgba(20,101,255,0.05)] px-3 h-10 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="text-[#71717A] flex items-center gap-1">
                <PhoneCall size={12} />
                <p className="text-[13px] font-normal">
                  {t("seatingManagement.callSheet.lastCall")}:
                </p>
              </div>
              <p className="font-semibold text-sm text-[#71717A]">
                {callStatus.lastCallTime
                  ? formatMilliSeconds(
                      callStatus.lastCallTime,
                      "yyyy/MM/dd HH:mm"
                    )
                  : "N/A"}
              </p>
            </div>
          </div>
        )}

      {(callStatus?.state === CALL_STATUS.IN_CALL ||
        genesysStatus === genesysStatusDataList.afterCallWork) && (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[5px] text-dark-text-secondary">
              <RxCardStackMinus size={14} />
              <p className="text-[13px] font-normal">
                {t("seatingManagement.callSheet.callId")}:
              </p>
            </div>
            <div className="flex items-center text-dark-text-primary">
              <CustomTooltip title={(callStatus?.mainCallId || callStatus?.callId)}>
                <p className="text-[13px] font-normal">
                  {truncate(
                    (callStatus?.mainCallId || callStatus?.callId) ? (callStatus?.mainCallId || callStatus?.callId) : undefined,
                    {
                      length: 20,
                      omission: "...",
                    }
                  )}
                </p>
              </CustomTooltip>
              {(callStatus?.mainCallId || callStatus?.callId) && (
                <Button
                  onClick={() =>
                    onCopyText(callStatus?.mainCallId ||callStatus?.callId || "", toast, t)
                  }
                  className="w-7 h-7 center shrink-0 text-black"
                  variant={"ghost"}
                >
                  <LuCopy size={16} />
                </Button>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[5px] text-dark-text-secondary">
              <LuClock size={14} />
              <p className="text-[13px] font-normal">
                {t("seatingManagement.callSheet.startTime")}:
              </p>
            </div>
            <div className="flex items-center text-dark-text-primary">
              <p className="text-[13px] font-normal">
                {callStatus?.startTime &&
                  formatMilliSeconds(callStatus.startTime, "yyyy/MM/dd HH:mm")}
              </p>
            </div>
          </div>
          <InfoCallItem
            classname={cn(
              "text-[13px] text-dark-text-secondary",
              callStatus?.hold.status === HOLD_STATUS.CHANNEL_HOLD &&
                "text-[#EF4444]"
            )}
            label={t("seatingManagement.callSheet.holdingCallTime")}
            icon={<AlarmClockOff size={14} />}
            content={
              genesysStatus !== genesysStatusDataList.afterCallWork ? (
                <span className="text-[13px] font-medium text-blue-primary">
                  {!!holdingTime && secondsToMmSs(holdingTime)}
                </span>
              ) : (
                <></>
              )
            }
          />
          <InfoCallItem
            classname="text-[13px] text-dark-text-secondary"
            label={t("seatingManagement.callSheet.numberOfHold")}
            icon={<TbPhonePause size={14} />}
            content={
              <span className="text-[13px] font-medium text-dark-text-primary">
                {holdState.holdTotal} ({Math.floor(holdState.holdDuration)}
                {t("seatingManagement.callSheet.holdDurationUnit")})
              </span>
            }
          />
          <Separator />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[5px] text-dark-text-secondary">
              <SmilePlus size={14} />
              <p className="text-[13px] font-normal">
                {t("seatingManagement.callSheet.customerEmotion")}:
              </p>
            </div>
            <div className="text-[13px] font-normal text-dark-text-primary">
              <CustomerEmotion emotionData={callStatus?.customerEmotion} />
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            <div className="flex items-center gap-[5px] text-dark-text-secondary">
              <ScanText size={14} />
              <p className="text-[13px] font-normal">
                {t("seatingManagement.callSheet.alarmKeyword")}:
              </p>
            </div>
            {callStatus?.bannedKeywords.map((keyword, index) => (
              <Badge key={index} variant={"outline"}>
                {keyword}
              </Badge>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default CallDetailInfo;
