import type { useAlertStatus } from "@/entities/SeatingManagement/lib/useAlertStatus";
import type { useCallSocket } from "@/entities/SeatingManagement/lib/useCallSocket";
import { createContext } from "react";

export type TCallSocketContextValue = {
  callData: ReturnType<typeof useCallSocket>;
  alertInCall: ReturnType<typeof useAlertStatus>;
};
const CallSocketContext = createContext<TCallSocketContextValue | null>(null);

export default CallSocketContext