import AxiosBase from "@/services/axios/AxiosBase";

export const fetchRaiseHand = async (callId: string) => {
    await AxiosBase.post('/api/conversation/raise-hand', { callId })
        .then(() => console.log("raise hand success"))
        .catch((err) => console.log("raise hand error: ", err))
};

export const fetchResetRaiseHand = async (callId: string) => {
    await AxiosBase.post('/api/conversation/raise-hand/reset', { callId })
        .then(() => console.log("reset raise hand success"))
        .catch((err) => console.log("reset raise hand error: ", err))
}
