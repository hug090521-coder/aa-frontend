import { useEffect } from "react";

function useUpdateAgentStatus(
  setAgentManagedList: React.Dispatch<React.SetStateAction<User[]>>,
  {
    genesysStatus,
    newUserStatus,
    callEnd,
  }: {
    genesysStatus?: any;
    newUserStatus?: any;
    callEnd?: any;
  }
) {
  useEffect(() => {
    const updateAgentField = (id: string, fields: Partial<User>) => {
      setAgentManagedList((prev) =>
        prev.map((user) => (user.id === id ? { ...user, ...fields } : user))
      );
    };

    if (genesysStatus) {
      updateAgentField(genesysStatus.userId, {
        statusGenesys: genesysStatus.displayStatus,
        genesysData: genesysStatus.currentStatus,
      });
    }

    if (newUserStatus) {
      updateAgentField(newUserStatus.userId, {
        statusChangedTime: newUserStatus.timestamp,
      });
    }

    if (callEnd) {
      setAgentManagedList((prev) =>
        prev.map((user) =>
          user.id === callEnd.agentId
            ? {
                ...user,
                lastCallTime: callEnd.endTime
              }
            : user
        )
      );
    }
  }, [genesysStatus, newUserStatus, callEnd, setAgentManagedList]);
}

export default useUpdateAgentStatus;
