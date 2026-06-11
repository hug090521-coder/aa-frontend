import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import { HOLD_STATUS } from "@/entities/SeatingManagement/constant/call";
import { useTranslation } from "react-i18next";

type Props = {
  className?: string;
  holdStatus?: string;
  status: string;
};

function GenesysStatus({ className, status, holdStatus }: Props) {
  const { t } = useTranslation();
  const formatStatus = holdStatus === HOLD_STATUS.CHANNEL_HOLD ? holdStatus : status;
  return (
    <span className={className}>
      {formatStatus !== genesysStatusDataList.offline && t(`genesys.status.${formatStatus}`)}
    </span>
  );
}

export default GenesysStatus;
