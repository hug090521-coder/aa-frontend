import useTranslation from "@/utils/hooks/useTranslation";
import { motion, Reorder } from "framer-motion";

interface Props {
  seatMap: SeatMap & {
    usersByExtension: User[];
  };
  seatMapIdSelected?: string;
  onDragEnd: () => void;
  onClick: () => void;
}

const SeatMapItem = ({
  seatMap,
  seatMapIdSelected,
  onDragEnd,
  onClick,
}: Props) => {
  const { t } = useTranslation();
  return (
    <Reorder.Item
      value={seatMap}
      id={seatMap.id}
      animate={{
        backgroundColor:
          seatMapIdSelected === seatMap.id ? "#ffffff" : "#E5E5E6",
        color: seatMapIdSelected === seatMap.id ? "#1465ff" : "#737373",
        transition: { duration: 0.5 },
      }}
      whileDrag={{ backgroundColor: "#f3f3f3" }}
      onClick={onClick}
      className="flex gap-1 items-center py-2 px-4 rounded-t-sm bg-[#E5E5E6] text-sm font-medium leading-5 border border-[#E4E4E7] border-b-0 cursor-pointer select-none text-nowrap truncate"
      onDragEnd={onDragEnd}
    >
      <motion.span layout="position">
        {`${t("settingSeatMap.seatMap.branch.label")} ${seatMap.branch}_${seatMap.floor}(${seatMap.name}) - ${seatMap.usersByExtension.length}CM`}
      </motion.span>
    </Reorder.Item>
  );
};

export default SeatMapItem;
