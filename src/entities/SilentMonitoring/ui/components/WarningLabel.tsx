import { WarningLabelItem } from "./WarningLabel/WarningLabelItem"
import { useMemo } from "react"
import { type AlertListGroupByTime } from "../../types"
import useTranslation from "@/utils/hooks/useTranslation"
import { formatMilliSeconds } from "@/utils/formatTime"


type Props = {
    alertList: TAlertList[]
}

export const WarningLabel = ({
    alertList
}: Props) => {
    const { t } = useTranslation();

    const groupedAlerts = useMemo<AlertListGroupByTime[]>(() => {
        const map = new Map<string, TAlertList[]>();

        alertList.forEach((alert) => {
        const time = formatMilliSeconds(alert.timestamp, "HH:mm");
        if (!map.has(time)) {
            map.set(time, []);
        }
        map.get(time)!.push(alert);
        });

        // Sắp xếp theo thời gian tăng dần
        return Array.from(map.entries())
        .map(([time, alerts]) => ({
            time,
            warningLabel: alerts,
        }))
        .sort((a, b) => a.time.localeCompare(b.time));
    }, [alertList]);

    return (
        <div className="border border-gray-200 text-black rounded-md">
            {/* header */}
            <div className="p-2 bg-gray-100 border-b border-gray-200 rounded-t-md">
                <p className="">
                    {t("silentMonitoring.warningLabel.title")}
                </p>
            </div>
            {/* content */}
            <div className="h-24 flex flex-col overflow-y-auto p-2 gap-2">
                {groupedAlerts.map(alert =>
                    <WarningLabelItem
                        alertListGroupByTime={alert}
                    />
                )}
                {/* <div ref={bottomRef} /> */}
            </div>
        </div >
    )
}