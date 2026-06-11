import CustomTooltip from "@/components/template/CustomTooltip";
import { SOCKET_EVENT_TYPE } from "@/constants/socket-event.constant";
import { type WarningLabel } from "@/entities/Call/types";
import { type AlertListGroupByTime } from "@/entities/SilentMonitoring/types";
import { formatMilliSeconds } from "@/utils/formatTime";
import useTranslation from "@/utils/hooks/useTranslation";
import { convertWarningLabelCode, getWarningLabelText } from "@/utils/warningLabel";
import { useMemo } from "react";
import { AiFillInfoCircle } from "react-icons/ai";

export const WarningLabelContent = ({
  warningLabels,
}: {
  warningLabels: WarningLabel[];
}) => {
  const { t } = useTranslation();

  const groupedData = useMemo<AlertListGroupByTime[]>(() => {
    if (!warningLabels || warningLabels.length === 0) return [];

    const map = new Map<string, TAlertList[]>();

    for (const warning of warningLabels) {
      const timeKey = formatMilliSeconds(warning.createdAt, "HH:mm");
      if (!map.has(timeKey)) {
        map.set(timeKey, []);
      }
      map.get(timeKey)!.push({
        type: convertWarningLabelCode(warning.code), // map code -> type
        timestamp: warning.createdAt, // convert Date -> number
        metadata: warning.metadata ?? undefined, // giữ metadata nếu có
      });
    }

    return Array.from(map.entries()).map(([time, alerts]) => ({
      time,
      warningLabel: alerts,
    }));
  }, [warningLabels]);

  if (!warningLabels || warningLabels.length === 0) {
    return <>{t("callHistoryDetail.warningLabel.empty")}</>;
  }

  return (
    <div className="w-full flex flex-col gap-2">
      {groupedData.map((group) => (
        <div
          key={group.time}
          className="flex border border-gray-200 rounded-md p-1.5 items-start gap-2 text-black text-xs"
        >
          <span className="text-gray-500 mt-0.5">{group.time}</span>
          <div className="flex flex-col items-start gap-2">
            {group.warningLabel.map((label) => (
              <div className="flex items-center justify-center gap-1">
                <AiFillInfoCircle className="size-3 text-primary" />
                <p className="text-dark-text-primary text-[13px]">
                  {getWarningLabelText(label, t)}
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
