import { Helmet } from "react-helmet-async";
import { UserRolesTable } from "@/entities/UserRole/ui/UserRolesTable";
import useTranslation from "@/utils/hooks/useTranslation";

export const UserRoleView = () => {
  const { t } = useTranslation();

  return (
    <>
      <Helmet>
        <title>{`${t("nav.userManagement.userRoleList")} – Agent Assist`}</title>
      </Helmet>
      <div className="p-4 bg-white rounded-lg border border-gray-200 flex flex-col h-full">
        <UserRolesTable />
      </div>
    </>
  );
};
