import { SocketContext } from "@/providers/context/SocketContext";
import { type SocketContextType } from "@/providers/SocketProvider";
import { useContext } from "react";

export const useSocket = (): SocketContextType => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error("useSocket must be used within a SocketProvider");
    }
    return context;
};