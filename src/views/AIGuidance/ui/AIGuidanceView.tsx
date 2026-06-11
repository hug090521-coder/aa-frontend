import { Helmet } from "react-helmet-async";
import AIGuidanceTable from "./components/AIGuidanceTable";
import useTranslation from "@/utils/hooks/useTranslation";

export const AIGuidanceView = () => {
  const { t } = useTranslation();

  return (
    <>
      <Helmet>
        <title>{`${t('nav.advanceGroup.aiGuidance')} – Agent Assist`}</title>
      </Helmet>
      <div className="p-4 bg-white rounded-lg border border-gray-200 flex flex-col h-full">
        <AIGuidanceTable />
      </div>
    </>
  );
};
