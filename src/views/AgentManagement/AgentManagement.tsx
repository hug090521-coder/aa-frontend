
import { useCurrentUser } from "@/entities/User/service/userService";

import { CallSocketProvider } from "@/providers/AgentManagementProvider";
import AgentManagementContent from "./AgentManagementContent";

export function AgentManagement() {
  const { data: userData } = useCurrentUser();

  return (
    <div className="-m-5">
      <CallSocketProvider
        userId={userData?.id}
      >
        <AgentManagementContent/>
      </CallSocketProvider>
    </div>
  );
}
