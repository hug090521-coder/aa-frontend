import { useContext } from "react";
import CallSocketContext from "./AgentManagementContext";

export const useCallSocketContext = () => {
  const context = useContext(CallSocketContext);
  if (!context) {
    throw new Error(
      "useCallSocketContext must be used within a CallSocketProvider"
    );
  }
  return context;
};
