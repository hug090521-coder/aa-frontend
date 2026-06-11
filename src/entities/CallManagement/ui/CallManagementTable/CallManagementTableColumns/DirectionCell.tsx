import { getIconCallByStatus } from "@/constants/call.constant";
import { useTranslation } from "react-i18next";
import { CALL_TYPE } from "@/entities/CallHistory/types";
import { type TDirectionCall } from "@/entities/SeatingManagement/types/seat";

type DirectionCellProps = {
  direction: TDirectionCall;
};

function DirectionCell({ direction }: DirectionCellProps) {
  const { t } = useTranslation();
  const { icon, color } = getIconCallByStatus(direction);

  const data = direction === CALL_TYPE.CALLIN ? "incoming" : "outgoing";
  const Icon = icon;
  const statusColor = color;

  return (
    <div className="flex items-center gap-2">
      <Icon className="w-4 h-4" style={{color: statusColor}} />
      <span className="text-sm">
        {t(`agentManagement.callListTable.${data}`)}
      </span>
    </div>
  );
}

export default DirectionCell;
