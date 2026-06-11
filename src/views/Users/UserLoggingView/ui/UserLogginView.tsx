import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { UserLoggingTable } from "@/entities/UserLogging/ui/UserLoggingTable";

export const UserLoggingView = () => {
  const { t } = useTranslation();

  return (
    <>
      <Helmet>
        <title>{`${t("nav.userManagement.userLogging")} – Agent Assist`}</title>
      </Helmet>
      <div className="p-4 bg-white rounded-lg border border-gray-200 flex flex-col">
        {/* <div className='w-full flex justify-between items-center '>
                    <h1 className="text-xl font-medium mb-2">
                        {t("user.logging.title")}
                    </h1>
                </div> */}
        <UserLoggingTable />
      </div>
    </>
  );
};
