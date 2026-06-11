import { memo, useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/sheet";
import { LuPhoneCall } from "react-icons/lu";
import { FaRegHand } from "react-icons/fa6";
import { Switch } from "@/components/shadcn/switch";

import { formatMilliSeconds } from "@/utils/formatTime";
import { useUpdateSpecialTracking } from "../../service/seatService";
import { useCallSocketContext } from "@/providers/context/UseCallSocketContext";
import CallDetailInfo from "@/components/call-detail/CallDetailInfo";
import AgentInfo from "./AgentInfo";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import { CALL_STATUS } from "@/entities/CallHistory/types";
import UserOnlineContext from "@/providers/context/UserOnlineContext";
import { getWarningLabelText } from "@/utils/warningLabel";

export type TCallInfoSheet = {
  callId: string;
  initialCallDetailTab: "call" | "conversation";
  isSpecialTracking: boolean;
};

type Props = {
  open?: boolean;
  agentData?: User;
  callStatus?: TCurrentCallStatus;
  onOpen?: (value: boolean) => void;
  onUpdateSpecialTracking?: (
    agentId: string,
    field: string,
    value: any
  ) => void;
};

function CallInfoSheet({
  open,
  agentData,
  callStatus,
  onOpen,
  onUpdateSpecialTracking,
}: Props) {
  const { t } = useTranslation();
  const {
    alertInCall: { getAlertListByAgentId },
  } = useCallSocketContext();
  const { userOnlineStatusList } = useContext(UserOnlineContext);
  const alertList = getAlertListByAgentId(agentData?.id);
  const { mutateAsync: mutateUpdateSpecialTracking } =
    useUpdateSpecialTracking();
  const [isTracking, setIsTracking] = useState(false);

  const sheetProps = {
    ...(open !== undefined && { open }),
    ...(onOpen && { onOpenChange: onOpen }),
  };

  const handleUpdateSpecialTracking = async (isSpecialTracking: boolean) => {
    try {
      if (!agentData) return;
      const response = await mutateUpdateSpecialTracking({
        id: agentData.id,
        specialTracking: isSpecialTracking,
      });
      if (response) {
        setIsTracking(isSpecialTracking);

        if (onUpdateSpecialTracking)
          onUpdateSpecialTracking(
            agentData.id,
            "specialTracking",
            isSpecialTracking
          );
      } else {
        console.log("Update seat failed");
      }
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("An unknown error occurred");
    }
  };
  useEffect(() => {
    if (!agentData) {
      // Nếu không có data agent thì tắt
      if (onOpen) {
        onOpen(false);
      }
    }
    setIsTracking(!!agentData?.specialTracking);
  }, [agentData]);

  return (
    <Sheet {...sheetProps}>
      <SheetContent className="p-0">
        <SheetHeader className="px-6 py-3 bg-[#F4F4F5]">
          <SheetTitle className="flex items-center gap-2">
            <LuPhoneCall className="w-4 h-4" />
            <span className="font-semibold text-dark-text-primary">
              {t("seatingManagement.callSheet.callSheetTitle")}
            </span>
          </SheetTitle>
        </SheetHeader>
        {agentData ? (
          <>
            <div className="p-4 flex flex-col gap-4 max-h-[calc(100vh-52px)] overflow-auto">
              <div className="space-y-2">
                <p className="text-dark-text-primary font-medium text-sm">
                  {t("seatingManagement.callSheet.agentInfo")}
                </p>
                <div className="rounded-md border p-3">
                  <AgentInfo
                    className="items-start"
                    agentData={agentData}
                    holdStatus={callStatus?.hold.status}
                    agentId={agentData?.id}
                    genesysStatus={agentData.statusGenesys}
                    currentGenesysStatus={agentData.genesysData}
                    onOpenMessage={() => onOpen && onOpen(false)}
                    isAgentOnline={userOnlineStatusList.some(
                      (agent) => agent === agentData?.id
                    )}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-dark-text-primary font-medium text-sm">
                  {t("seatingManagement.callSheet.detail")}
                </p>
                <CallDetailInfo
                  callStatus={callStatus}
                  genesysStatus={agentData.statusGenesys}
                  statusChangedTime={agentData.statusChangedTime}
                  isAgentOnline={userOnlineStatusList.some(
                    (agent) => agent === agentData?.id
                  )}
                />
              </div>
              {(callStatus?.state === CALL_STATUS.IN_CALL ||
                agentData.statusGenesys === genesysStatusDataList.idle ||
                agentData.statusGenesys ===
                  genesysStatusDataList.afterCallWork) && (
                <div className="rounded-lg border p-3">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-1">
                      <div className="center w-6 h-6 rounded-full bg-[#F4F4F5]">
                        <FaRegHand className="w-3 h-3 text-dark-text-primary" />
                      </div>
                      <p className="text-sm font-normal text-dark-text-secondary">
                        {t("seatingManagement.callSheet.alertTitle")}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 max-h-64 overflow-auto">
                      {alertList &&
                        alertList.rawAlert.map((warning, index) => (
                          <div key={index}>
                            <div className="text-dark-text-secondary">
                              {formatMilliSeconds(
                                warning.timestamp,
                                "yyyy/MM/dd HH:mm:ss"
                              )}
                            </div>
                            <div className="text-sm font-medium text-dark-text-primary">
                              {getWarningLabelText(warning, t)}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Switch
                  checked={isTracking}
                  id="special"
                  className="data-[state=checked]:!bg-blue-primary"
                  onCheckedChange={handleUpdateSpecialTracking}
                />
                <label
                  htmlFor="special"
                  className="text-dark-text-secondary text-xs hover:cursor-pointer"
                >
                  {t("seatingManagement.callSheet.specialSupervision")}
                </label>
              </div>
            </div>
          </>
        ) : (
          <div className="">{t("common.noData")}</div>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default memo(CallInfoSheet);
