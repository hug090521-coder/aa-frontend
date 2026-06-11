import { Link } from "react-router-dom";
import { memo, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { type User } from "@/@types/users";
import { cn } from "@/lib/utils";
import CustomTooltip from "@/components/template/CustomTooltip";
import AgentIncallCard from "./AgentIncallCard";
import AgentOutcallCard from "./AgentOutcallCard";
import { getIconCallByStatus } from "@/constants/call.constant";
import { CALL_STATUS, CALL_TYPE } from "@/entities/CallHistory/types";
import GenesysStatus from "@/components/template/GenesysStatus";
import { HOLD_STATUS } from "../../constant/call";
import { navigationRoutes } from "@/configs/navigation.config/navigationRoutes";
import { useCallSocketContext } from "@/providers/context/UseCallSocketContext";
import { Monitor, PhoneOff } from "lucide-react";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";

type CardProps = {
  agentData: User;
  className: string;
  callStatus?: TCurrentCallStatus;
  isAgentOnline?: boolean;
  genesysStatus?: string;
  onOpenDetails: (agentId: string, isTrackingData: boolean) => void;
};

function SeatCardComponent({
  agentData,
  className,
  callStatus,
  isAgentOnline,
  genesysStatus,
  onOpenDetails,
}: CardProps) {
  const { t } = useTranslation();
  const {
    alertInCall: { getRaiseHandByCallId, getAlertListByAgentId },
  } = useCallSocketContext();
  const raiseHand = getRaiseHandByCallId(callStatus?.callId);
  const alertList = getAlertListByAgentId(agentData.id);
  const [triggerAlert, setTriggerAlert] = useState(false);

  const statusForIcon =
    callStatus?.hold?.status === HOLD_STATUS.CHANNEL_HOLD
      ? callStatus.hold.status
      : callStatus?.direction || (CALL_TYPE.CALLIN as TDirectionCall);
  const { icon: DirectionIcon, color: iconColor } =
    getIconCallByStatus(statusForIcon);
  const handleOpenDetailSheet = (agentData: User) => {
    onOpenDetails(agentData.id, agentData.specialTracking);
  };

  useEffect(() => {
    if (
      raiseHand?.isActive ||
      (alertList?.currentAlert && alertList.currentAlert.length > 0)
    ) {
      setTriggerAlert(true);
    } else {
      setTriggerAlert(false);
    }
  }, [raiseHand, alertList]);

  return (
    <div
      className={cn(
        "rounded-xl bg-white flex flex-col !px-0 h-[350px]",
        genesysStatus === genesysStatusDataList.offline && "border",
        className
      )}
    >
      {/* Card header */}
      <div
        className={cn(
          "px-3 pt-3 pb-8 grid grid-cols-3 gap-1 h-[71px]",
          genesysStatus !== genesysStatusDataList.offline &&
            "border rounded-s-xl rounded-e-xl"
        )}
      >
        {genesysStatus !== genesysStatusDataList.offline && (
          <>
            {agentData.genesysData?.status === genesysStatusDataList.offline ||
            !agentData.extension ? (
              <div
                className={cn(
                  "col-span-1 flex items-center gap-1 p-2 h-[30px] rounded-md border border-gray-300 bg-gray-50 select-none",
                  callStatus?.state === CALL_STATUS.IN_CALL &&
                    "bg-gray-100 border-gray-400 text-dark-text-primary"
                )}
              >
                <Monitor size={14} />
                <p className="text-[13px] font-semibold text-dark-text-primary line-clamp-1">
                  {t("seatingManagement.noDevice")}
                </p>
              </div>
            ) : (
              <CustomTooltip title={agentData?.extension}>
                <div
                  className={cn(
                    "col-span-1 flex items-center gap-1 p-2 h-[30px] rounded-md border border-gray-300 bg-gray-50 select-none",
                    callStatus?.state === CALL_STATUS.IN_CALL &&
                      "bg-gray-100 border-gray-400 text-dark-text-primary"
                  )}
                >
                  <Monitor size={14} />
                  <p className="text-[13px] font-semibold text-dark-text-primary truncate">
                    {/* {truncate(agentData.extension, {
                      length: 10,
                      omission: "...",
                    })} */}
                    {agentData.extension}
                  </p>
                </div>
              </CustomTooltip>
            )}
            <div
              className={cn(
                "col-span-2 flex-grow center h-[30px] border rounded-md select-none border-gray-300 bg-white",
                genesysStatus === genesysStatusDataList.idle &&
                  "bg-[#18181B12] border-none"
              )}
            >
              <div className="center flex-1 px-2">
                <CustomTooltip
                  title={
                    <div className="flex gap-1">
                      {t("seatingManagement.statusGenesys")}:
                      <GenesysStatus
                        className="text-[13px] line-clamp-1"
                        status={genesysStatus || genesysStatusDataList.offline}
                        holdStatus={callStatus?.hold?.status}
                      />
                    </div>
                  }
                >
                  <div>
                    <GenesysStatus
                      className="text-[13px] text-dark-text-primary line-clamp-1"
                      status={genesysStatus || genesysStatusDataList.offline}
                      holdStatus={callStatus?.hold?.status}
                    />
                  </div>
                </CustomTooltip>
              </div>
              <Link
                to={navigationRoutes.silentMonitoringDetail(
                  callStatus?.callId || ""
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "w-[30px] h-[30px] rounded-md border flex justify-center items-center",
                  callStatus &&
                    (callStatus.state === CALL_STATUS.IN_CALL ||
                      genesysStatus === genesysStatusDataList.afterCallWork)
                    ? ""
                    : "bg-[#18181B]/10 pointer-events-none"
                )}
                style={
                  callStatus &&
                  (callStatus.state === CALL_STATUS.IN_CALL ||
                    genesysStatus === genesysStatusDataList.afterCallWork)
                    ? {
                        backgroundColor: iconColor,
                        borderColor: iconColor,
                      }
                    : undefined
                }
              >
                {callStatus &&
                (callStatus.state === CALL_STATUS.IN_CALL ||
                  genesysStatus === genesysStatusDataList.afterCallWork) ? (
                  <DirectionIcon size={12} color="white" />
                ) : (
                  <PhoneOff size={12} color="white" />
                )}
              </Link>
            </div>
          </>
        )}
      </div>
      {/* Card body */}
      <div
        className={cn(
          "flex-1 -mt-5 bg-white pt-4 pb-[6px] px-3 rounded-xl overflow-auto",
          triggerAlert ? "bg-red-50 border-[#EF4444]" : "bg-white",
          genesysStatus !== genesysStatusDataList.offline && "border"
        )}
      >
        {callStatus &&
          ((genesysStatus === genesysStatusDataList.interacting) ||
          genesysStatus === genesysStatusDataList.afterCallWork ? (
            <AgentIncallCard
              agentData={agentData}
              callStatus={callStatus}
              raiseHandData={raiseHand}
              alertList={alertList?.currentAlert || []}
              onOpenDetailSheet={handleOpenDetailSheet}
              isAgentOnline={isAgentOnline}
            />
          ) : (
            <div className={cn(triggerAlert ? "bg-red-50" : "bg-white")}>
              <AgentOutcallCard
                isAgentOnline={isAgentOnline}
                agentData={agentData}
                callStatus={callStatus}
                onOpenDetailSheet={handleOpenDetailSheet}
              />
            </div>
          ))}
      </div>
    </div>
  );
}

export const SeatCard = memo(SeatCardComponent, (prev, next) => {
  return (
    prev.agentData === next.agentData &&
    prev.callStatus === next.callStatus &&
    prev.genesysStatus === next.genesysStatus &&
    prev.isAgentOnline === next.isAgentOnline
  )
})
