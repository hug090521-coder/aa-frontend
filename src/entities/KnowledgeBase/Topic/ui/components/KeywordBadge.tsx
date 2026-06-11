import { X } from "lucide-react";
import type { FC } from "react";

type KeywordBadgeProps = {
    label: string,
    index: number,
    onRemove: (index: number) => void
}

export const KeywordBadge: FC<KeywordBadgeProps> = (props) => {

    const { label, index, onRemove } = props;

    return (
        <div
            key={index}
            className="bg-blue-100 flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-black rounded-sm w-fit">
            <span>{label}</span>
            <X
                onClick={() => onRemove(index)}
                className="h-4 w-4 cursor-pointer" />
        </div>
    );
};