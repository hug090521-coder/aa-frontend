import {
  useEffect,
  useState,
  useRef,
  useCallback,
  startTransition,
} from "react";
import { connect } from "socket.io-client";
import { WARNING_LABEL } from "@/constants/warning-label";
import { getGenesysStatus } from "@/utils/genesysStatus";
import { SOCKET_EVENT_TYPE } from "@/constants/socket-event.constant";
import { HOLD_STATUS } from "../constant/call";

const ALLOWED_EVENTS = new Set([
  SOCKET_EVENT_TYPE.SUPERVISOR,
  SOCKET_EVENT_TYPE.EVENT,
  SOCKET_EVENT_TYPE.HOLD,
  SOCKET_EVENT_TYPE.CUSTOMER_EMOTION,
  SOCKET_EVENT_TYPE.WARNING,
]);

const ADD_REMOVE_END_TYPES = new Set(["add-call", "remove-call", "end-call"]);

const FLUSH_INTERVAL_MS = 1000;

export function useCallSocket(userId: string | undefined) {
  // Data store
  const callMapRef = useRef<Map<string, TCall>>(new Map());

  // Buffering
  const changedCallIdsRef = useRef<Set<string>>(new Set());

  // Agent ID
  const agentCallMapRef = useRef<Map<string, string>>(new Map());

  // Snapshot array for rendering
  const [incallList, setIncallList] = useState<TCall[]>([]);

  const [callEnd, setCallEnd] = useState<{
    callId: string;
    agentId: string;
    endTime: number;
  }>();
  const [genesysStatus, setGenesysStatus] = useState<TGenesysStatus>();
  const [newAgentExtension, setNewAgentExtension] =
    useState<TGenesysNewExtension>();

  // Mark a call as changed
  const markCallChanged = useCallback((callId: string) => {
    changedCallIdsRef.current.add(callId);
  }, []);

  // Create snapshot array
  const flushChanges = useCallback(() => {
    if (changedCallIdsRef.current.size === 0) return;

    startTransition(() => {
      setIncallList((prevList) => {
        const callMap = callMapRef.current;
        const newList: TCall[] = [];

        // Update changed calls
        prevList.forEach((prevCall) => {
          const callId = prevCall.id;
          if (callMap.has(callId)) {
            if (changedCallIdsRef.current.has(callId)) {
              newList.push(callMap.get(callId)!);
            } else {
              newList.push(prevCall);
            }
          }
        });

        // Add new calls
        callMap.forEach((call, callId) => {
          if (!prevList.find((c) => c.id === callId)) {
            newList.push(call);
          }
        });

        changedCallIdsRef.current.clear();
        return newList;
      });
    });
  }, []);

  const handleCallFromSocket = useCallback(
    (callData: any) => {
      if (!callData?.state) return;

      const { type, value } = callData.state;
      const callMap = callMapRef.current;
      const agentCallMap = agentCallMapRef.current;

      switch (type) {
        case "add-call": {
          const callId = callData.callId;
          if (!callMap.has(callId)) {
            const formatedData = JSON.parse(value);

            const newCallData: TCall = {
              ...formatedData,
              start: new Date(formatedData.start).getTime(),
              createdAt: new Date(formatedData.createdAt).getTime(),
            };

            // Update lastCall cho agent
            setCallEnd({
              callId: newCallData.id,
              agentId: newCallData.agentId,
              endTime: new Date().getTime(),
            });

            // Remove old call from same agent if exists
            const oldCallId = agentCallMap.get(newCallData.agentId);
            if (oldCallId) {
              callMap.delete(oldCallId);
              markCallChanged(oldCallId);
            }

            // Add new call
            callMap.set(callId, newCallData);
            agentCallMap.set(newCallData.agentId, callId);
            markCallChanged(callId);
          }
          break;
        }

        case "remove-call": {
          const callId = callData.callId;
          const existingCall = callMap.get(callId);

          if (existingCall) {
            const updatedCall: TCall = {
              ...existingCall,
              holdStatus: HOLD_STATUS.CHANNEL_UNHOLD as "unhold",
              status: "end-call",
              holdDuration: value.callData.holdDuration,
              holdTimes: value.callData.holdTimes,
              end: value.callData.endTime,
            };

            callMap.set(callId, updatedCall);
            markCallChanged(callId);
          }
          break;
        }

        case "end-call": {
          const agentId = value.agentId;
          const callId = agentCallMap.get(agentId);

          if (callId) {
            callMap.delete(callId);
            agentCallMap.delete(agentId);
            markCallChanged(callId);
          }
          break;
        }

        default:
          break;
      }
    },
    [markCallChanged]
  );

  const getGenesysStatusFromData = (data: any): TGenesysStatus | undefined => {
    const status = getGenesysStatus(data, true);

    return status;
  };

  const handleDataGenesysFromSocket = useCallback((data: any) => {
    if (data?.state?.type === SOCKET_EVENT_TYPE.AGENT_STATUS_CHANGE) {
      setGenesysStatus(getGenesysStatusFromData(data));
    } else if (data?.state?.type === SOCKET_EVENT_TYPE.PHONE_STATION_CHANGE) {
      setNewAgentExtension({
        userId: data.userId,
        newExtension: data.state.value.newExtension,
      });
    }
  }, []);

  const handleEventFromSocket = useCallback(
    (eventData: any, callData: any) => {
      const callMap = callMapRef.current;

      // Xử lý event
      switch (eventData) {
        case SOCKET_EVENT_TYPE.SUPERVISOR:
        case SOCKET_EVENT_TYPE.EVENT: {
          handleCallFromSocket(callData);
          break;
        }

        case SOCKET_EVENT_TYPE.HOLD: {
          const { value } = callData.state;
          const callId = callData.callId;
          const existingCall = callMap.get(callId);

          if (existingCall) {
            const updatedCall: TCall = {
              ...existingCall,
              holdStatus: value.holdStatus,
              holdTimes: value.holdTimes,
            };

            callMap.set(callId, updatedCall);
            markCallChanged(callId);
          }
          break;
        }

        case SOCKET_EVENT_TYPE.CUSTOMER_EMOTION: {
          const { value } = callData.state;
          const callId = callData.callId;
          const existingCall = callMap.get(callId);

          if (existingCall) {
            const updatedCall: TCall = {
              ...existingCall,
              customerEmotion: value,
            };

            callMap.set(callId, updatedCall);
            markCallChanged(callId);
          }
          break;
        }

        case SOCKET_EVENT_TYPE.WARNING: {
          const { value } = callData.state;
          const callId = callData.callId;
          const existingCall = callMap.get(callId);

          if (existingCall) {
            const updatedCall: TCall = {
              ...existingCall,
              warningLabel: [
                ...(existingCall.warningLabel || []),
                value.warningLabel,
              ],
            };

            switch (value.warningLabel.code) {
              case WARNING_LABEL.KEYWORD_HIGHLIGHT:
                updatedCall.bannedKeywords = [
                  ...value.warningLabel.keywords,
                  ...(existingCall.bannedKeywords || []),
                ];
                break;

              default:
                // Có thể log nếu có label chưa xử lý
                break;
            }

            callMap.set(callId, updatedCall);
            markCallChanged(callId);
          }
          break;
        }
      }
    },
    [handleCallFromSocket, markCallChanged]
  );

  // Snapshot interval
  useEffect(() => {
    const intervalId = setInterval(() => {
      flushChanges();
    }, FLUSH_INTERVAL_MS);

    return () => {
      clearInterval(intervalId);
    };
  }, [flushChanges]);

  useEffect(() => {
    if (!userId) return;

    const socket = connect(import.meta.env.VITE_BASE_URL, {
      transports: ["polling", "websocket"],
    });

    socket.on("connect", () => {
      socket.emit("user-listener", { userId });
      console.log("Call connected");
    });

    socket.on("alert", (alert) => {
      const { event, data } = JSON.parse(alert);

      handleDataGenesysFromSocket(data);
      console.table({
        event, socketData: data
      });
      if (ALLOWED_EVENTS.has(event)) {
        // nếu là SUPERVISOR | EVENT thì check thêm type
        if (
          event === SOCKET_EVENT_TYPE.SUPERVISOR ||
          event === SOCKET_EVENT_TYPE.EVENT
        ) {
          if (data?.state && ADD_REMOVE_END_TYPES.has(data.state.type)) {
            handleEventFromSocket(event, data);
          } else {
            // bỏ qua các type khác
          }
        } else {
          // HOLD | CUSTOMER_EMOTION | WARNING
          handleEventFromSocket(event, data);
        }
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [userId, handleDataGenesysFromSocket, handleEventFromSocket]);

  return {
    incallList,
    genesysStatus,
    callEnd,
    newAgentExtension,
    setIncallList: useCallback(
      (newList: TCall[] | ((prev: TCall[]) => TCall[])) => {
        const listToSet = typeof newList === "function" ? newList(incallList) : newList;

        // Update Map
        callMapRef.current.clear();
        agentCallMapRef.current.clear();
        changedCallIdsRef.current.clear();

        listToSet.forEach((call) => {
          callMapRef.current.set(call.id, call);
          agentCallMapRef.current.set(call.agentId, call.id);
          changedCallIdsRef.current.add(call.id);
        });

        // Immediate flush
        flushChanges();
      },
      [incallList, flushChanges]
    ),
  };
}
