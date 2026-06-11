import AxiosBase from "@/services/axios/AxiosBase";

/**
 * Fetch lấy trạng thái agent bấm end-call chưa
 * True -> Đã bấm -> Không hiện button
 * False -> Chưa bấm -> hiện button
*/
export const fetchEndcallStatus = async (agentId: string) => {
  try {
    const response = await AxiosBase.get(`/api/genesys/end-call-status`, {
      params: { userId: agentId },
    });
    return response.data; // { userId: string, endCallStatus: boolean }
  } catch (err) {
    console.error("Handle fetch end call status error: ", err);
    throw err;
  }
};

export const fetchFinishCall = async (agentId: string) => {
  try {
    const response = await AxiosBase.post("/api/genesys/finish-call", { agentId });
    return response.data;
  } catch (err) {
    console.error("Handle finish call error: ", err);
    throw err;
  }
};
