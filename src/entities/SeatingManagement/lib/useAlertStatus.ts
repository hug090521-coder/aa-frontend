import { useEffect, useState } from "react";
import { connect } from "socket.io-client";
import _ from "lodash";

import { SOCKET_EVENT_TYPE } from "@/constants/socket-event.constant";
import { fetchAgentAlertList } from "../service/alertService";
import { useSocket } from "@/services/socket/useSocket";

const defaultRaiseHand = (): TRaiseHand => ({
  isActive: false,
  count: 0,
  lastRaiseTime: "",
  expireAt: 0,
});

export function useAlertStatus(userId: string | undefined) {
  const { socket } = useSocket();

  const [raiseHandListInCall, setRaiseHandList] = useState<TRaiseHandState[]>(
    []
  );
  const [alertListInCall, setAlertListInCall] = useState<TAlertListState[]>([]);

  // Lấy raise-hand khi vừa vào màn hình
  const handleSetRaiseHandState = (callId: string, raiseHand: TRaiseHand) => {
    setRaiseHandList((prev) => {
      const idx = prev.findIndex((i) => i.callId === callId);
      if (idx === -1) {
        return [...prev, { callId, raiseHand }];
      }
      const updated = [...prev];
      updated[idx] = { callId, raiseHand };
      return updated;
    });
  };

  // Lấy alert list khi vừa vào màn hình
  const getAlertListFirstTime = async () => {
    try {
      const res = await fetchAgentAlertList();
      setAlertListInCall(
        res.map((alert) => ({
          agentId: alert.userId,
          alertList: alert.alertList,
        }))
      );
    } catch (error) {
      console.error("Failed to fetch alert list:", error);
    }
  };

  const getRaiseHandByCallId = (callId?: string): TRaiseHand | undefined => {
    const found = raiseHandListInCall.find((i) => i.callId === callId);
    return found?.raiseHand;
  };

  const getAlertListByAgentId = (
    agentId?: string
  ):
    | {
        rawAlert: TAlertList[];
        currentAlert: TAlertList[];
      }
    | undefined => {
    const found = alertListInCall.find((i) => i.agentId === agentId);
    return found?.alertList;
  };

  // Xử lý socket event
  const updateRaiseHand = (callId: string, raiseHand: TRaiseHand) => {
    setRaiseHandList((prev) => {
      const idx = prev.findIndex((i) => i.callId === callId);
      if (idx === -1) return [...prev, { callId, raiseHand }];
      const updated = [...prev];
      updated[idx] = { callId, raiseHand };
      return updated;
    });
  };
  const resetRaiseHand = (callId: string, partial?: Partial<TRaiseHand>) => {
    setRaiseHandList((prev) => {
      const idx = prev.findIndex((i) => i.callId === callId);
      if (idx === -1) return prev;
      const updated = [...prev];
      updated[idx] = {
        ...updated[idx],
        raiseHand: { ...updated[idx].raiseHand, ...partial },
      };
      return updated;
    });
  };

  // Hàm helper để update alert list
  const updateList = (
    prev: TAlertListState[],
    agentId: string,
    newAlertData: TAlertListState["alertList"]
  ): TAlertListState[] => {
    const updated = _.cloneDeep(prev);
    const idx = _.findIndex(updated, { agentId });

    if (idx !== -1) {
      // cập nhật alertList mới
      updated[idx].alertList = newAlertData;
    } else {
      // thêm mới
      updated.push({ agentId, alertList: newAlertData });
    }

    return updated;
  };

  const updateAlert = (agentId: string, newAlertData: TAlertListState["alertList"]) => {
    setAlertListInCall((prev) =>
      updateList(prev, agentId, newAlertData)
    );
  };

  const handleAlertFromSocket = (eventData: string, alertData: any) => {
    const { callId, userId } = alertData || {};

    switch (eventData) {
      case SOCKET_EVENT_TYPE.RAISE_HAND:
      case SOCKET_EVENT_TYPE.LOWER_HAND: {
        updateRaiseHand(callId, alertData.state?.value);
        break;
      }

      case SOCKET_EVENT_TYPE.TRIGGER_ALERT:
      case SOCKET_EVENT_TYPE.DISMISS_ALERT:
      case SOCKET_EVENT_TYPE.RESET_ALERT: {
        console.log("new alert: ", alertData.state);
        updateAlert(userId, alertData.state?.value);
        break;
      }

      case SOCKET_EVENT_TYPE.RESET_RAISE_HAND:
        resetRaiseHand(callId, defaultRaiseHand());
        break;
    }
  };

  const onAlert = (message: any) => {
    const { event, data } = JSON.parse(message);
    handleAlertFromSocket(event, data);
  }

  // Kết nối socket
  useEffect(() => {
    if (userId && socket) {
      socket.on("alert", onAlert);
  
      return () => {
        socket.off("alert", onAlert);
      };
    }
  }, [socket, userId]);

  useEffect(() => {
    // Get alert list
    getAlertListFirstTime();
  }, [])

  return {
    raiseHandListInCall,
    alertListInCall,
    handleSetRaiseHandState,
    getRaiseHandByCallId,
    getAlertListByAgentId,
  };
}
