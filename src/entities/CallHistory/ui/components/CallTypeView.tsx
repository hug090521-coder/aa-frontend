import useTranslation from "@/utils/hooks/useTranslation";
import { CALL_TYPE, CALL_TYPE_LABEL } from "../../types"

import { BsTelephoneInbound, BsTelephoneOutbound } from "react-icons/bs";

type CallTypeProps = {
    type: keyof typeof CALL_TYPE | string;
}

const IconCallType = ({ type }: { type: string }) => {
    if (type === CALL_TYPE.INBOUND || type === CALL_TYPE.CALLIN) {
        return <BsTelephoneInbound className="text-orange-400" />
    } else if (type === CALL_TYPE.OUTBOUND || type === CALL_TYPE.CALLOUT) {
        return <BsTelephoneOutbound className="text-blue-500" />
    }
}

export const CallTypeView = ({
    type,
}: CallTypeProps) => {
    const { t } = useTranslation();

    return (
        <div className="flex items-center justify-start gap-1.5 ">
            <IconCallType type={type} />
            <span className="text-xs">
                {t(CALL_TYPE_LABEL[type as keyof typeof CALL_TYPE_LABEL])}
            </span>
        </div>
    )
}

