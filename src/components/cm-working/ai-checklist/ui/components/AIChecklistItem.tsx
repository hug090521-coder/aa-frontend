import { cn } from "@/lib/utils"
import { FaRegCircleCheck } from "react-icons/fa6"

type Props = {
    name: string
    completed: boolean
}

export const AIChecklistItem = ({
    name,
    completed,
}: Props) => {

    return (
        <div className="w-full flex items-center justify-start gap-1.5">
            <FaRegCircleCheck
                className={cn(
                    completed ? "text-green-600" : "text-gray-300"
                )}
            />
            <p className="text-black">
                {name}
            </p>
        </div>
    )
}