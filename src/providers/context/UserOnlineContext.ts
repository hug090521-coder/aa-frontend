import React from "react";

export type UserOnlineContextType = {
  userOnlineStatusList: string[];
  newUserStatus?: UserStatus;
};

export type UserStatus = {
  userId: string;
  status: 'online' | 'offline',
  timestamp?: number;
};

export type StatusFormSocket = {
  status: 'online' | 'offline',
  data: {
    userId: string;
    timestamp: number;
  }
}

const UserOnlineContext = React.createContext<UserOnlineContextType>({
  userOnlineStatusList: [],
  newUserStatus: undefined,
});

export default UserOnlineContext;
