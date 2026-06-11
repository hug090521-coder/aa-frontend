import React, { useEffect, useState } from "react";
import { connect } from "socket.io-client";

import { fetchUserOnlineList } from "@/services/UserService";
import { useSessionUser } from "@/store/authStore";
import UserOnlineContext, {
  type UserOnlineContextType,
  type StatusFormSocket,
  type UserStatus,
} from "./context/UserOnlineContext";
import { useSocket } from "@/services/socket/useSocket";

export function UserOnlineProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { socket } = useSocket();

  const { userId } = useSessionUser((state) => state.user);
  const [userStatusList, setUserStatusList] = useState<string[]>([]);
  const [newUserStatus, setNewUserStatus] = useState<UserStatus>()
  const getUserOnlineStatusList = async (userId: string) => {
    try {
      const res = await fetchUserOnlineList();

      if (res) {
        const updatedList: string[] = [...res.users];
        const index = updatedList.findIndex(
          (onlineId: string) => onlineId === userId
        );

        if (index === -1) {
          // Chưa có thì thêm mới
          updatedList.unshift(userId);
        }

        setUserStatusList(updatedList);
      }
    } catch (error) {
      throw new Error("Failed to fetch user online list");
    }
  };

  const updateUserList = (prev: string[], newUserStatus: StatusFormSocket): string[] => {
    const { status, data: newData } = newUserStatus
    const filtered = prev.filter((uid) => uid !== newData.userId);
    return status === "online"
      ? [...filtered, newData.userId]
      : filtered;
  };
  useEffect(() => {
    if (!userId || !socket) return;

    // const socket = connect(import.meta.env.VITE_BASE_URL, {
    //   transports: ["polling", "websocket"],
    // });

    // socket.on("connect", () => {
    //   socket.emit("user-listener", { userId });
    //   socket.emit("user-online-listener", { userId });
    // });

    // heartbeat mỗi 45s
    const interval = setInterval(() => {
      // console.log("heartbeat: ", `${(new Date()).getHours()}:${(new Date()).getMinutes()}`);
      socket.emit("heartbeat", { userId });
    }, 45 * 1000);

    socket.on("presence", (alert) => {
      console.log("newUserStatus: ", alert);
      const { event, data } = JSON.parse(alert);

      if (event === "user-status-change") {
        setNewUserStatus({
          ...data.data,
          status: data.status
        })
        setUserStatusList((prev) => updateUserList(prev, data));
      }

    });

    // first fetch
    getUserOnlineStatusList(userId);

    return () => {
      clearInterval(interval);
    };
  }, [socket, userId]);

  const contextValue: UserOnlineContextType = {
    userOnlineStatusList: userStatusList,
    newUserStatus,
  };

  return (
    <UserOnlineContext.Provider value={contextValue}>
      {children}
    </UserOnlineContext.Provider>
  );
}
