import { useCurrentUser } from "@/entities/User/service/userService";
import { RoleCode } from "@/entities/UserRole/types/userRole";
import { useAgentAccessible } from "@/services/UserService";
import React from "react";
import { Navigate } from "react-router-dom";
import Loading from "../shared/Loading";

function AgentGuard({ children }: { children: React.ReactNode }) {
  const { data: currentUser, isLoading: isUserLoading } = useCurrentUser();
  const isAgent = currentUser?.roles?.some((role) => role.code === RoleCode.CM || role.code === RoleCode.AGENT);
  const userId = currentUser?.id ?? "";

  const { data: isAccessible, isLoading: isAccessibleLoading } =
    useAgentAccessible(userId, {
      enabled: !!currentUser && isAgent,
    });

  if (isUserLoading || (isAgent && isAccessibleLoading)) {
    return (
      <div className="flex flex-auto flex-col h-[100vh]">
        <Loading loading={true} />
      </div>
    );
  }

  if (isAgent && !isAccessible?.result) {
    return <Navigate to="/access-denied?reason=concurrent-limit" />;
  }

  return <>{children}</>;
}

export default AgentGuard;
