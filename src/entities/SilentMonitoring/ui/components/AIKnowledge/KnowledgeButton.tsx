import { cn } from "@/lib/utils"
import { LuCheckCheck } from "react-icons/lu"

type Props = {
    label: string,
    read: boolean,
    onClick: () => void
    duplicateDocQuantity: number;
}
export const KnowledgeButton = ({
    label,
    read,
    onClick,
    duplicateDocQuantity
}: Props) => {

    return (
        <button
            className={cn("relative border border-gray-300 rounded-md bg-white text-black font-medium p-2 hover:bg-gray-100 ",
                read && "border-blue-300"
            )}
            onClick={onClick}
        >
            {label}{' '}
            {duplicateDocQuantity > 0 && (
                <>({duplicateDocQuantity})</>
            )}
            {read &&
                <span className="absolute -top-1 -right-1 h-3.5 w-3.5 flex items-center justify-center rounded-full bg-primary text-white">
                    <LuCheckCheck size={9} />
                </span>
            }
        </button>
    )
}