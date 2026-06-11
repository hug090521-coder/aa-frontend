import { BsListCheck } from "react-icons/bs"

type Props = {
    onClick: () => void;
}

export const AIChecklistShortcut = ({
    onClick,
}: Props) => {

    return (
        <button
            onClick={onClick}
            className="flex items-center justify-center h-10 w-10 rounded-full border border-gray-300 bg-white">
            <BsListCheck color="black" size={18} />
        </button>
    )
}