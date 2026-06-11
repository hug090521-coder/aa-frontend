import { getEmotionIcon } from "@/entities/SeatingManagement/constant/Emotions";

type CustomerEmotionCellProps = {
  data: CustomerEmotional;
};
function CustomerEmotionCell({ data }: CustomerEmotionCellProps) {
  return (
    <div className="flex gap-4 items-center">
      <div className="flex items-center gap-1">
        {getEmotionIcon("negative")}
        <span className="">{data?.negative}</span>
      </div>
      <div className="flex items-center gap-1">
        {getEmotionIcon("neutral")}
        <span className="">{data?.neutral}</span>
      </div>
    </div>
  );
}

export default CustomerEmotionCell;
