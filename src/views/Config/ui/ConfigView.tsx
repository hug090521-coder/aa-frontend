import { Helmet } from "react-helmet-async";
import useTranslation from "@/utils/hooks/useTranslation";
import { Config } from "@/entities/Config/ui/Config";

export const ConfigView = () => {
  const { t } = useTranslation();
  return (
    <>
      <Helmet>
        <title>{`${t("nav.advanceGroup.config")} – Agent Assist`}</title>
      </Helmet>
      <div className="p-4 bg-white rounded-lg border border-gray-200 flex flex-col h-full">
        {/* <h1 className="text-xl font-medium mb-4">
                    {t("configPage.title")}
                </h1> */}
        <Config />
      </div>
    </>
  );
};
