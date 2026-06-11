import { Helmet } from "react-helmet-async";
import { UsersTable } from "@/entities/User/ui/UsersTable";
import useTranslation from "@/utils/hooks/useTranslation";

export const UserView = () => {
  const { t } = useTranslation();

  return (
    <>
      <Helmet>
        <title>{`${t("nav.userManagement.userList")} – Agent Assist`}</title>
      </Helmet>
      <div className="p-4 bg-white rounded-lg border border-gray-200 flex flex-col h-full">
        <UsersTable />
      </div>
    </>
  );
};
