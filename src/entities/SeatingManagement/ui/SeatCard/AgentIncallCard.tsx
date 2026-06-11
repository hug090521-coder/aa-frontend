import { useTranslation } from "react-i18next";

import { PiArrowSquareIn } from "react-icons/pi";

import CallerInfo from "../CallerInfo";
import SeatStatus from "../SeatStatus";
import { Link } from "react-router-dom";
import type { User } from "@/@types/users";
import { TbAlertTriangleFilled } from "react-icons/tb";
import { cn } from "@/lib/utils";
import { navigationRoutes } from "@/configs/navigation.config/navigationRoutes";
import { fetchResetAlert } from "../../service/alertService";
import { fetchResetRaiseHand } from "@/components/cm-working/transcriptions/service/raiseHandApi";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";

type AgentIncallCardProps = {
  agentData: User;
  callStatus: TCurrentCallStatus;
  raiseHandData?: TRaiseHand;
  alertList: TAlertList[];
  onOpenDetailSheet: (agentData: User, status: TCurrentCallStatus) => void;
  isAgentOnline?: boolean;
};

function AgentIncallCard({
  agentData,
  callStatus,
  raiseHandData,
  alertList,
  onOpenDetailSheet,
  isAgentOnline,
}: AgentIncallCardProps) {
  const { t } = useTranslation();

  const handleOpenDetailSheet = () => {
    onOpenDetailSheet(agentData, callStatus);
  };

  const handleOpenSilentMonitoring = async (agentId: string) => {
    if (raiseHandData && raiseHandData.count > 0) {
      fetchResetRaiseHand(callStatus.callId);
    }
    fetchResetAlert(agentId);
  };

  return (
    <>
      <div
        className={cn()
        // "pt-4 pb-[10px] px-4 h-full",
        // triggerAlert ? "bg-red-50 border-[#EF4444]" : "bg-white"
        }
      >
        <CallerInfo
          callId={callStatus.callId}
          agentId={agentData.id}
          avatarUrl={agentData.avatarUrl || ""}
          fullname={`${agentData.firstName} ${agentData.lastName}`}
          raiseHand={raiseHandData}
          onAvatarClick={handleOpenDetailSheet}
          statusChangedTime={agentData?.statusChangedTime}
          isAgentOnline={isAgentOnline}
        />
        <div className="flex items-center justify-between mt-[14px] gap-2">
          <p className="text-dark-text-primary font-medium text-[13px]">
            {t("seatingManagement.callSheet.callSheetTitle")}
          </p>
          <div className="border-t border-dashed flex-1"></div>
        </div>
        <div className="mt-[14px]">
          <SeatStatus
            currentStatus={callStatus}
            genesysStatus={agentData.statusGenesys}
          />
        </div>
        {agentData.statusGenesys !== genesysStatusDataList.afterCallWork && (
          <div className="mt-2 space-y-1">
            <div className="flex items-center justify-between h-10">
              {alertList.length > 1 ? (
                <div className="flex items-center gap-1 border-[#D63120] border-l-[3px] h-7 flex-1 px-2 bg-gradient-to-r from-[rgba(214,49,32,0.1)] to-transparent">
                  <TbAlertTriangleFilled className="text-[#D63120] size-5" />
                  <span className="">
                    {alertList.length} {t("common.warning")}
                  </span>
                </div>
              ) : (
                <div className="flex-1"></div>
              )}
              <Link
                to={navigationRoutes.silentMonitoringDetail(
                  callStatus?.callId || ""
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 h-9 center text-blue-primary rounded-md border bg-white hover:bg-gray-50 transition-all"
                onClick={() => handleOpenSilentMonitoring(agentData.id)}
              >
                <span className="flex items-center justify-center gap-1 text-[13px]">
                  {t("seatingManagement.alertSheet.seeDetails")}
                  <PiArrowSquareIn className="h-5 w-5 translate-y-[2px]" />
                </span>
              </Link>
            </div>
          </div>
        )}
        {/* {isOpenDragModal && (
          <SeatDragDialog
            seatId={seatId}
            callId={agentData.id || ""}
            startTime={agentData.startAt}
            callStatus={callStatus}
            currentTimeCounter={timeCounter}
            onCloseModal={onOpenDragModal}
          ></SeatDragDialog>
        )} */}
      </div>
    </>
  );
}

export default AgentIncallCard;
