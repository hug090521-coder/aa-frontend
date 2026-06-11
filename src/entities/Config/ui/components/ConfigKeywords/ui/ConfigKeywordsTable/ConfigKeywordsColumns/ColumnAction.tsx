import { Button } from "@/components/shadcn/button"
import { FaRegEdit } from "react-icons/fa"
import { LuTrash2 } from "react-icons/lu"

type Props = {
    onSelect: (type: "edit" | "delete") => void
}
function ColumnAction({ onSelect }: Props) {
  return (
    <div className="flex gap-4">
        <Button variant="outline" size="icon" className="size-8" onClick={() => onSelect("edit")}>
            <FaRegEdit className="text-dark-text-secondary" />
        </Button>
        <Button variant="outline" size="icon" className="size-8" onClick={() => onSelect("delete")}>
            <LuTrash2 className="text-red-alert" />
        </Button>
    </div>
  )
}

export default ColumnAction