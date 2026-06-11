import { createContext } from "react";
import { type SocketContextType } from "../SocketProvider";

export const SocketContext = createContext<SocketContextType | undefined>(undefined);
