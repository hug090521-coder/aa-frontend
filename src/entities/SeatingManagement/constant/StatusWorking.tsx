import { CALL_TYPE } from "@/entities/CallHistory/types";

export const STATUS_WORKING_INITIAL: TCurrentCallStatus = {
  bannedKeywords: [],
  raiseHand: {
    isActive: false,
    count: 0,
    lastRaiseTime: "",
    expireAt: 0,
  },
  warningLabel: [],
  emotion: "",
  alertList: [],
  callId: "",
  callNumber: "",
  agentId: "",
  state: "end-call",
  startTime: 0,
  direction: CALL_TYPE.CALLIN as TDirectionCall,
  hold: {
    status: "unhold",
    duration: 0,
    times: [],
  },
  mainCallId: "",
};
