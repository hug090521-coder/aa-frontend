import useTranslation from "@/utils/hooks/useTranslation";
import type { FC } from "react";

type Props = {
    tag: string
}


export const TagBadge: FC<Props> = ({ tag }) => {

    const { t } = useTranslation();

    return (
        <div className={`flex items-center justify-center w-fit border border-gray-400 rounded-md gap-1 px-2.5 py-1 `}>
            <span className="font-medium text-black">
                {t(`common.tag.${tag}`)}
            </span>
        </div>
    );
}