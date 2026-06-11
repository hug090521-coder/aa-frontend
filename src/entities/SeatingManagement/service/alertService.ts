import AxiosBase from "@/services/axios/AxiosBase";

export const fetchAgentAlertList = async (): Promise<
  {
    userId: string;
    alertList: {
      rawAlert: TAlertList[];
      currentAlert: TAlertList[];
    };
  }[]
> => {
  const res = await AxiosBase.get(`/api/conversation/agent-alert/all`);
  return res.data;
};

export const fetchAgentAlertListById = async (
  userId: string
): Promise<{
  userId: string;
  alertList: {
    rawAlert: TAlertList[];
    currentAlert: TAlertList[];
  };
}> => {
  const res = await AxiosBase.get(`/api/conversation/agent-alert/${userId}`);
  return res.data;
};

export const fetchResetAlert = async (userId: string) => {
  await AxiosBase.post("/api/conversation/agent-alert/reset", { userId })
    .then(() => console.log("reset alert success"))
    .catch((err) => console.log("reset alert error: ", err));
};
