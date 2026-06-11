import { type AlertListGroupByTime } from "@/entities/SilentMonitoring/types"
import useTranslation from "@/utils/hooks/useTranslation"
import { getWarningLabelText } from "@/utils/warningLabel"
import { LuSiren } from "react-icons/lu"

type Props = {
    alertListGroupByTime: AlertListGroupByTime,
}

export const WarningLabelItem = ({
    alertListGroupByTime,
}: Props) => {
    const { t } = useTranslation();
    return (
        <div className="flex border border-gray-200 rounded-md p-1.5 items-start gap-2 text-black text-xs">
            <span className="text-gray-500 mt-0.5">
                {alertListGroupByTime.time}
            </span>
            <div className="flex flex-col items-start gap-2">
                {alertListGroupByTime.warningLabel.map(label =>
                    <div className="flex items-center justify-center gap-0.5">
                        <LuSiren className="text-primary" />
                        <p >
                            {getWarningLabelText(label, t)}
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}