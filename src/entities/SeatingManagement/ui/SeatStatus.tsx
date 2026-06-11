import { useTranslation } from "react-i18next";
import { LuSmilePlus } from "react-icons/lu";
import CustomTooltip from "@/components/template/CustomTooltip";
import truncate from "lodash/truncate";
import { FaSignal } from "react-icons/fa";
import { RxTextNone } from "react-icons/rx";
import { cn, secondsToMmSs } from "@/lib/utils";
import { HOLD_STATUS } from "../constant/call";
import DurationCall from "@/entities/PresentationManagement/ui/components/DurationCall";
import { useEffect, useRef, useState } from "react";
import { type HoldState } from "@/entities/SilentMonitoring/types";
import {
  getHoldDuration,
  getHoldingDuration,
  getHoldTotal,
} from "@/utils/holdTimeCaculation";
import { InfoCallItem } from "@/entities/SilentMonitoring/ui/components/InfoCall/InfoCallItem";
import { AlarmClockOff } from "lucide-react";
import CustomerEmotion from "./CustomerEmotion";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";

type Props = {
  currentStatus: TCurrentCallStatus;
  genesysStatus?: string;
};

function SeatStatus({ currentStatus, genesysStatus }: Props) {
  const { t } = useTranslation();

  // const [holdState, setHoldState] = useState<HoldState>({
  //   holdStatus: "",
  //   holdingDuration: 0,
  //   holdDuration: 0,
  //   holdTotal: 0,
  //   holdTimes: []
  // });
  const [holdingTime, setHoldingTime] = useState<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | undefined>(undefined);

  useEffect(() => {
    if (currentStatus?.state === "end-call") {
      setHoldingTime(0);
      clearInterval(intervalRef.current);
      return;
    }
    const status = currentStatus?.hold.status;
    if (status === HOLD_STATUS.CHANNEL_HOLD) {
      if (!intervalRef.current) {
        intervalRef.current = setInterval(() => {
          setHoldingTime((prev) => prev + 1);
        }, 1000);
      }
    }
    if (status === HOLD_STATUS.CHANNEL_UNHOLD) {
      clearInterval(intervalRef.current);
      intervalRef.current = undefined;
      setHoldingTime(0);
    }

    return () => {
      clearInterval(intervalRef.current);
    };
  }, [currentStatus?.state, currentStatus?.hold.status]);

  useEffect(() => {
    if (currentStatus?.hold.times) {
      const holdTimes = getHoldingDuration(currentStatus?.hold.times);
      setHoldingTime(holdTimes);
    }
  }, [currentStatus.hold.times]);

  // useEffect(() => {
  //   const status = currentStatus?.hold.status;
  //   const holdTimes = currentStatus?.hold.times;
  //   if (status && Array.isArray(holdTimes)) {
  //     setHoldState((prev) => ({
  //       ...prev,
  //       ...(status === HOLD_STATUS.CHANNEL_UNHOLD && {
  //         holdDuration: getHoldDuration(holdTimes),
  //       }),
  //       holdStatus: status,
  //       holdingDuration: 0,
  //       holdTotal: getHoldTotal(holdTimes),
  //     }));
  //   }
  // }, []);

  // useEffect(() => {
  //   const status = currentStatus?.hold.status;
  //   const holdTimes = currentStatus?.hold.times;
  //   setHoldState({
  //     holdStatus: status ?? "",
  //     holdDuration: getHoldDuration(holdTimes ?? []),
  //     holdingDuration: getHoldingDuration(holdTimes ?? []),
  //     holdTotal: getHoldTotal(holdTimes ?? []),
  //     holdTimes: holdTimes ?? [],
  //   });
  // }, [currentStatus]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between h-6">
        <div className="flex items-center gap-[5px] text-dark-text-secondary">
          <FaSignal className="w-4 h-4" />
          <p className="font-normal text-[13px] line-clamp-1">
            {t("seatingManagement.durationCall")}:
          </p>
        </div>
        <div className="flex items-center text-dark-text-primary">
          <p
            className={cn(
              "font-normal text-[13px] text-blue-primary",
              currentStatus.state === "end-call" && "font-semibold"
            )}
          >
            <DurationCall
              holdTimes={currentStatus.hold.times}
              holdStatus={currentStatus.hold.status}
              start={currentStatus.startTime}
              end={currentStatus.lastCallTime}
              state={currentStatus.state}
            />
          </p>
        </div>
      </div>
      <InfoCallItem
        classname="text-[13px] text-dark-text-secondary"
        label={t("seatingManagement.holdCallTime")}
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
      <div className="w-full border-t border-dashed"></div>

      <div className="flex items-center justify-between h-6">
        <div className="flex items-center gap-[5px] text-dark-text-secondary">
          <RxTextNone className="w-4 h-4" />
          <p className="font-normal text-[13px]">
            {t("seatingManagement.alertKeyword")}:
          </p>
        </div>
        <div className="flex items-center gap-2">
          {currentStatus.bannedKeywords &&
            currentStatus.bannedKeywords.map((kw, index) => {
              if (index === 1) {
                return (
                  <CustomTooltip
                    key={index}
                    render={() =>
                      currentStatus.bannedKeywords
                        .slice(1)
                        .map((kw) => (
                          <p className="text-xs font-normal">{kw}</p>
                        ))
                    }
                  >
                    <div
                      key={index}
                      className="bg-white border rounded-md px-2 py-[2px] text-dark-text-primary text-xs select-none hover:cursor-pointer"
                    >
                      +{currentStatus.bannedKeywords.length - 1}
                    </div>
                  </CustomTooltip>
                );
              }

              if (index > 1) {
                return null;
              }

              return (
                <CustomTooltip key={index} title={kw}>
                  <div className="text-dark-text-primary text-xs">
                    {truncate(kw, {
                      length: 12,
                      omission: "...",
                    })}
                  </div>
                </CustomTooltip>
              );
            })}
        </div>
      </div>
      <div className="flex items-center justify-between h-6">
        <div className="flex items-center gap-[5px] text-dark-text-secondary">
          <LuSmilePlus className="w-4 h-4" />
          <p className="font-normal text-[13px]">
            {t("seatingManagement.customerEmotionsTitle")}:
          </p>
        </div>
        <CustomerEmotion emotionData={currentStatus?.customerEmotion} />
      </div>
    </div>
  );
}

export default SeatStatus;
