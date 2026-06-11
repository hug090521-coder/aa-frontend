import useTranslation from "@/utils/hooks/useTranslation";
import SeatMapTable from "./components/SeatMapTable";
import { Helmet } from "react-helmet-async";

export const SettingSeatMapView = () => {
  const { t } = useTranslation();

  return (
    <>
      <Helmet>
        <title>{`${t("nav.advanceGroup.settingSeatMap")} – Agent Assist`}</title>
      </Helmet>
      <div className="p-4 bg-white rounded-lg border border-gray-200 flex flex-col h-full">
        <SeatMapTable />
      </div>
    </>
  );
};
