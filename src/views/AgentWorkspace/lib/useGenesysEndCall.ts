import { formatGenesysStatus } from "@/utils/genesysStatus";
import { useEffect, useState } from "react";
import { fetchEndcallStatus } from "../services/callService";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import { getLastCallByAgent } from "@/entities/Call/service/callService";

export const useGenesysEndCall = (
  agentData: any,
  fetchedGenesysStatus: any,
  lastCallFetchedOnce: boolean,
  setLastCallFetchedOnce: (v: boolean) => void,
  handleSetCallDetail: (data: TCall) => void
) => {
  const [isShowEndcallBtn, setIsShowEndcallBtn] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!agentData) return;
      const currentGenesysStatus = formatGenesysStatus(fetchedGenesysStatus);
      const endcallStatus = await fetchEndcallStatus(agentData.id);

      if (endcallStatus) {
        setIsShowEndcallBtn(!endcallStatus.endCallStatus);

        if (
          currentGenesysStatus === genesysStatusDataList.afterCallWork &&
          !endcallStatus.endCallStatus &&
          !lastCallFetchedOnce
        ) {
          try {
            const lastCallRes = await getLastCallByAgent([agentData.id]);

            if (lastCallRes) {
              const findCall = lastCallRes.find(call => call.agentId === agentData.id)

              if (findCall) {
                console.log("Set trong useGenesysEndCall");
                handleSetCallDetail(findCall);
                setLastCallFetchedOnce(true);
              } 
            }
          } catch (err) {
            console.error(err);
          }
        }
      }
    };

    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agentData?.id, fetchedGenesysStatus, lastCallFetchedOnce]);

  return { isShowEndcallBtn, setIsShowEndcallBtn };
};
