import { LuSquareUserRound } from "react-icons/lu"
import { InfoCallItem } from "./InfoCallItem"
import { RxCardStackMinus } from "react-icons/rx"
import CustomTooltip from "@/components/template/CustomTooltip"
import { truncate } from "lodash"
import { FaRegClock } from "react-icons/fa6"
import { formatDatetimeAndHour, secondsToMmSs } from "@/lib/utils"
import { TbMessageCircleOff, TbPhonePause } from "react-icons/tb"
import { type Call } from "@/entities/Call/types"
import { useEffect, useRef, useState } from "react"
import { HOLD_STATUS } from "@/entities/SeatingManagement/constant/call"
import { type HoldState } from "@/entities/SilentMonitoring/types"
import useTranslation from "@/utils/hooks/useTranslation"

type Props = {
    call: Call,
    holdState: HoldState,
    endCall: boolean,
}
export const InfoCall = ({
    call,
    holdState,
    endCall,
}: Props) => {
    const { t } = useTranslation();
    const {
        holdStatus,
        holdDuration,
        holdTotal,
        holdingDuration,
    } = holdState;

    const intervalRef = useRef<NodeJS.Timeout | undefined>(undefined);
    const [holdingTime, setHoldingTime] = useState<number>(holdingDuration);


    useEffect(() => {
        if (endCall) {
            setHoldingTime(0);
            clearInterval(intervalRef.current);
            return;
        }
        if (holdStatus === HOLD_STATUS.CHANNEL_HOLD) {
            if (!intervalRef.current) {
                intervalRef.current = setInterval(() => {
                    setHoldingTime(prev => prev + 1);
                }, 1000);
            }
        }
        if (holdStatus === HOLD_STATUS.CHANNEL_UNHOLD) {
            clearInterval(intervalRef.current);
            intervalRef.current = undefined;
            setHoldingTime(0);
        }

        return () => {
            clearInterval(intervalRef.current);
        };
    }, [endCall, holdStatus])


    useEffect(() => {
        setHoldingTime(holdingDuration);
    }, [holdingDuration])


    return (
        <div className="w-full flex flex-col gap-3">
            <InfoCallItem
                icon={<LuSquareUserRound />}
                label={t("silentMonitoring.infoCall.agentId")}
                content={
                    <CustomTooltip title={call.agent?.refId || call.agent?.email}>
                        <p className="truncate text-sm">
                            {truncate(call.agent?.refId || call.agent?.email, {
                                length: 26,
                                omission: "...",
                            })}
                        </p>
                    </CustomTooltip>
                }
            />
            <InfoCallItem
                label={t("silentMonitoring.infoCall.callId")}
                icon={<RxCardStackMinus />}
                rawContent={call?.mainCallId || call.id}
                content={
                    <CustomTooltip title={call?.mainCallId || call.id}>
                        <p className="truncate text-sm">
                            {truncate(call?.mainCallId || call.id, {
                                length: 24,
                                omission: "...",
                            })}
                        </p>
                    </CustomTooltip>
                }
                btnCopy
            />
            <InfoCallItem
                label={t("silentMonitoring.infoCall.startTime")}
                icon={<FaRegClock />}
                content={<span className="text-sm ">
                    {formatDatetimeAndHour(call.start)}
                </span>}
            />
            <InfoCallItem
                label={t("silentMonitoring.infoCall.holdingDuration")}
                icon={<TbMessageCircleOff />}
                content={
                    <span className="text-sm font-semibold text-primary">
                        {secondsToMmSs(holdingTime)}
                    </span>
                }
            />
            <InfoCallItem
                label={`${t("silentMonitoring.infoCall.holdCount")}(${t("silentMonitoring.infoCall.holdDuration")})`}
                icon={<TbPhonePause />}
                content={
                    <span className="text-sm font-medium text-black">
                        {holdTotal}{t("silentMonitoring.infoCall.holdCountUnit")} ({Math.floor(holdDuration)}{t("silentMonitoring.infoCall.holdDurationUnit")})
                    </span>
                }
            />
        </div>
    )
}