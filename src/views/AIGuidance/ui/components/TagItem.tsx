import Notice from "@/assets/svg/Notice";
import { Button } from "@/components/shadcn/button";
import { Tooltip } from "@/components/ui";
import { cn } from "@/lib/utils";
import useTranslation from "@/utils/hooks/useTranslation";
import { Info, TriangleAlert } from "lucide-react";
import { FaEdit } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";
import { DeleteTagModal } from "./DeleteTagModal";
import { type Dispatch, type SetStateAction, useState } from "react";

const TagItem = ({
  isSuccess,
  tag,
  onDelete,
  onEdit,
  tagIdEdit,
  setIsEditTag,
}: {
  isSuccess?: boolean;
  tag: GuidanceTag;
  onDelete?: () => void;
  onEdit?: () => void;
  tagIdEdit?: string;
  setIsEditTag?: Dispatch<SetStateAction<boolean>>;
}) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  function getTagTypeText(type: string | undefined) {
    switch (type) {
      case "violation":
        return t(
          "aiGuidance.settingAiGuidance.createTag.signal.type.violation"
        );
      case "notice":
        return t("aiGuidance.settingAiGuidance.createTag.signal.type.notice");
      case "good-signal":
        return t(
          "aiGuidance.settingAiGuidance.createTag.signal.type.positiveSignal"
        );
      default:
        return type;
    }
  }

  const getIconType = (type: string | undefined) => {
    switch (type) {
      case "violation":
        return <TriangleAlert color="red" size={16} />;
      case "notice":
        return <Notice />;
      case "good-signal":
        return <Info color="#27AE60" size={16} />;
      default:
        return type;
    }
  };
  return (
    <div
      className={cn(
        "relative grid grid-cols-7 gap-5 py-2 px-3 border border-[#E4E4E7] border-l-4 text-[13px] text-black hover:bg-[#F4F4F5] group",
        tag.type === "good-signal" && "border-l-[#27AE60]",
        tag.type === "violation" && "border-l-[#EF4444]",
        tag.type === "notice" && "border-l-[#1465FF]"
      )}
    >
      <div className="flex items-center gap-2 col-span-2 text-nowrap">
        <div className="min-w-fit">{getIconType(tag.type)}</div>
        <span>{getTagTypeText(tag.type)}</span>
      </div>
      <div className="truncate col-span-2 ">
        <Tooltip title={tag.name} className="text-[13px]">
          <span className="text-nowrap truncate">{tag.name}</span>
        </Tooltip>
      </div>
      <div className="truncate col-span-3">
        <span className="text-[#71717A]">
          {t("aiGuidance.settingAiGuidance.guidanceTag.instruction")}:{" "}
        </span>
        <Tooltip title={tag.description} className="text-[13px]">
          {tag.description}
        </Tooltip>
      </div>
      <div
        className={cn(
          "flex gap-1 absolute top-[2px] right-3 opacity-0 transition-opacity",
          onEdit && "group-hover:opacity-100"
        )}
      >
        <Button
          disabled={isSuccess}
          className="w-8 h-8"
          variant={"outline"}
          onClick={onEdit}
        >
          <FaEdit />
        </Button>
        <DeleteTagModal
          onClick={() => {
            if (onDelete) {
              onDelete();
              setIsOpen(false);
              if (tag.id === tagIdEdit && setIsEditTag) {
                setIsEditTag(false);
              }
            }
          }}
          name={tag.name}
          isOpen={isOpen}
          onOpenChange={setIsOpen}
        >
          <Button className="w-8 h-8" variant={"outline"} disabled={isSuccess}>
            <RiDeleteBinLine />
          </Button>
        </DeleteTagModal>
      </div>
    </div>
  );
};

export default TagItem;
