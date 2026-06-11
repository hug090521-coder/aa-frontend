import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import { SOCKET_EVENT_TYPE } from "@/constants/socket-event.constant";
import { snakeToCamel } from "@/lib/utils";

export const getGenesysStatus = (data: any, disabledFormat: boolean = false): TGenesysStatus | undefined => {
  if (!data?.state || !data?.userId) return;

  const { type, value } = data.state;
  if (type === SOCKET_EVENT_TYPE.AGENT_STATUS_CHANGE) {
    console.log(
      `New Genesys status: ${value.displayStatus} for user ${data.userId} (extension: ${data.extension})`
    );
    return {
      currentStatus: {
        status: formatGenesysStatus(value.currentStatus?.status, disabledFormat),
        timestamp: value.currentStatus?.timestamp,
      },
      displayStatus: formatGenesysStatus(value.displayStatus, disabledFormat),
      userId: data.userId,
      extension: data.extension,
    };
  }

  return;
};

export const formatGenesysStatus = (
  status?: string,
  disabledFormat: boolean = false
): string => {
  if (!status) return genesysStatusDataList.offline;

  return !disabledFormat ? snakeToCamel(status.toLowerCase()) : status;
};
