import { SOCKET_EVENT_TYPE } from "@/constants/socket-event.constant";
import { useEffect, useRef } from "react";

export const useSocketHandlers = (
  socket: any,
  currentCallId: string,
  handlers: Record<string, (data: any) => void>
) => {
  const currentCallIdRef = useRef(currentCallId);

  useEffect(() => {
    currentCallIdRef.current = currentCallId;
  }, [currentCallId]);

  const onAlert = (message: any) => {
    try {
      const { event, data } = JSON.parse(message);

      if (
        event !== SOCKET_EVENT_TYPE.EVENT &&
        event !== SOCKET_EVENT_TYPE.AGENT_STATUS_CHANGE &&
        (!data.call_id || currentCallIdRef.current !== data.call_id)
      ) {
        return;
      }

      const handler = handlers[event];
      if (handler) handler(data);
    } catch (error) {
      console.error("Error parsing socket message:", error);
    }
  };

  useEffect(() => {
    if (!socket) return;
    socket.on("alert", onAlert);
    return () => {
      socket.off("alert", onAlert);
    };
  }, [socket, handlers]);
};