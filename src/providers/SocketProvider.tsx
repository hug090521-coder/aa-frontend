import { Button } from "@/components/shadcn/button";
import { Notification, toast } from "@/components/ui";
import { navigationRoutes } from "@/configs/navigation.config/navigationRoutes";
import { useSessionUser } from "@/store/authStore";
import useTranslation from "@/utils/hooks/useTranslation";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io, type Socket } from "socket.io-client";
import { SocketContext } from "./context/SocketContext";
import { CALL_TYPE } from "@/entities/CallHistory/types";

const BACKEND_URL = `${import.meta.env.VITE_BASE_URL}`;


export interface SocketContextType {
    socket: Socket | null;
    isConnected: boolean;
}

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { t } = useTranslation();
    const translationRef = useRef(t);
    const socketRef = useRef<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const isNavigatedRef = useRef<boolean>(false);
    const navigate = useNavigate();

    const { userId } = useSessionUser((state) => state.user);

    const onAlertMessage = (message: any) => {
        const { event, data } = JSON.parse(message);
        if (event !== "event") return;

        if (window.location.pathname.startsWith(navigationRoutes.cmWorking)) {
            return;
        }

        const isStartCall = data?.state?.type === "add-call";
        if (isStartCall && data?.userId === userId && !isNavigatedRef.current) {
            const callId = data?.callId; // call_id
            // const isSV = !!data?.isSV;
            // const callUrlRedirect = isSV ? `${navigationRoutes.silentMonitoringDetail(callId)}`
            //     : `${navigationRoutes.genesisCallback}?callid=${callId}`;
            const callUrlRedirect = `${navigationRoutes.genesisCallback}?callid=${callId}`;
            const direction = data?.direction ?? CALL_TYPE.CALLIN;
            toast.push(
                <Notification
                    title={translationRef.current(`alertToastMessage.new${direction}`)}
                    type={'warning'}
                    duration={3 * 60 * 1000}
                    className="bg-gray-50"
                    closable
                    onClick={() => {
                        // window.open(callUrlRedirect, "_blank");
                        navigate(callUrlRedirect);
                    }}
                >
                    <Button
                        className="p-0 text-primary"
                        variant={'link'}
                    >
                        {translationRef.current('alertToastMessage.viewCallDetail')}
                    </Button>
                </Notification>,
            )
            isNavigatedRef.current = true;
        } else if (data?.final === true) {
            isNavigatedRef.current = false;
        }
    };

    const onConnect = () => {
        console.log("Socket provider connected: ", userId);
        socketRef.current?.emit("user-listener", { userId });
        socketRef.current?.emit("user-online-listener", { userId });
        setIsConnected(true);
    }

    useEffect(() => {
        socketRef.current = io(BACKEND_URL, {
            autoConnect: false,
        });

        return () => {
            socketRef.current?.disconnect();
            console.log("disconnect socket alert");
        };
    }, [userId]);

    useEffect(() => {
        if (!userId) return;
        if (!socketRef.current) return;

        socketRef.current.on("connect", onConnect);
        socketRef.current.on("alert", onAlertMessage);

        if (!socketRef.current.connected) {
            socketRef.current.connect();
        } else {
            onConnect(); // Đã kết nối, gọi luôn handler
        }

        return () => {
            socketRef.current?.off("connect", onConnect);
            socketRef.current?.off("alert", onAlertMessage);
        };
    }, [userId]);

    useEffect(() => {
        translationRef.current = t;
    }, [t]);


    return <SocketContext.Provider
        value={{
            socket: socketRef.current,
            isConnected,
        }}
    >
        {children}
    </SocketContext.Provider>;
};
