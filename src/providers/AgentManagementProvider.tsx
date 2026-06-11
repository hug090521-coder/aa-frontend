import { type ReactNode } from "react";
import CallSocketContext from "./context/AgentManagementContext";
import { useCallSocket } from "@/entities/SeatingManagement/lib/useCallSocket";
import { useAlertStatus } from "@/entities/SeatingManagement/lib/useAlertStatus";

interface CallSocketProviderProps {
  userId?: string;
  children: ReactNode;
}

export const CallSocketProvider = ({
  userId,
  children,
}: CallSocketProviderProps) => {
  const callData = useCallSocket(userId);
  const alertInCall = useAlertStatus(userId);

  return (
    <CallSocketContext.Provider value={{ callData, alertInCall }}>
      {children}
    </CallSocketContext.Provider>
  );
};
