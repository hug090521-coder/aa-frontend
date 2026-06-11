import { X } from "lucide-react";
import type { FC } from "react";

type KeywordBadgeProps = {
    label: string,
    id: string,
    onRemove: (id: string) => void
}

export const KeywordBadge: FC<KeywordBadgeProps> = (props) => {

    const { label, id, onRemove } = props;

    return (
        <div
            key={id}
            className="bg-blue-100 flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-black rounded-sm w-fit">
            <span>{label}</span>
            <X
                onClick={() => onRemove(id)}
                className="h-4 w-4 cursor-pointer" />
        </div>
    );
};