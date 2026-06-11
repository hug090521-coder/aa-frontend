import { ImPhoneHangUp } from "react-icons/im";
import { useTranslation } from "react-i18next";
import { HOLD_STATUS } from "@/entities/SeatingManagement/constant/call";
import GenesysStatus from "../template/GenesysStatus";
import { getIconCallByStatus } from "@/constants/call.constant";
import { CALL_TYPE } from "@/entities/CallHistory/types";
import DurationCall, {
  type HoldTime,
} from "@/entities/PresentationManagement/ui/components/DurationCall";
import { CM_WORKING_CALL_STATUS } from "@/views/AgentWorkspace/constants/cmworking.constant";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import { cn } from "@/lib/utils";

export interface CallStatusProps {
  callStatus: string;
  holdStatus: { status: "hold" | "unhold"; holdTimes: HoldTime[] } | undefined;
  genesysStatus?: string;
  callDetail: TCall | undefined;
  onEndCall?: () => void;
}

const CallStatus = ({
  callStatus,
  holdStatus,
  genesysStatus,
  callDetail,
}: CallStatusProps) => {
  const statusForIcon =
    holdStatus?.status === HOLD_STATUS.CHANNEL_HOLD
      ? holdStatus.status
      : callDetail?.type || (CALL_TYPE.CALLIN as TDirectionCall);
  const { icon: DirectionIcon, color: iconColor } =
    getIconCallByStatus(statusForIcon);
  console.log("holdStatus: ", holdStatus);
  console.log("callDetail: ", callDetail);

  return (
    <div className="flex items-center justify-between w-full h-[50px] p-2 border-b border-[#1465FF26] bg-white">
      <div className="flex items-center gap-2">
        <div
          className="h-9 w-9 center rounded-md"
          style={{
            backgroundColor:
              callStatus === CM_WORKING_CALL_STATUS.FREE ||
                callStatus === CM_WORKING_CALL_STATUS.FINISHED
                ? "#71717A"
                : iconColor,
          }}
        >
          {callStatus === CM_WORKING_CALL_STATUS.FREE ||
            callStatus === CM_WORKING_CALL_STATUS.FINISHED ? (
            <ImPhoneHangUp className="text-white size-4" />
          ) : (
            <DirectionIcon className="text-white size-4" />
          )}
        </div>
        <GenesysStatus
          className="font-medium text-[#09090B] text-base"
          status={genesysStatus || genesysStatusDataList.offline}
          holdStatus={holdStatus?.status}
        />
      </div>
      <div className="">
        {callStatus === CM_WORKING_CALL_STATUS.FREE
          // || callStatus === CM_WORKING_CALL_STATUS.FINISHED 
          ? (
            <></>
          ) : (
            <p className="text-[#1465FF] text-lg font-semibold">
              {callDetail && (
                <DurationCall
                  holdTimes={holdStatus?.holdTimes ?? callDetail.holdTimes}
                  holdStatus={holdStatus?.status ?? callDetail.holdStatus}
                  start={callDetail.createdAt}
                  state={callDetail.status}
                  end={callDetail.end}
                />
              )}
            </p>
          )}
      </div>
    </div>
  );
};

export default CallStatus;
