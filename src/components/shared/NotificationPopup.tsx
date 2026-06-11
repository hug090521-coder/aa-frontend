import { forwardRef, useMemo } from "react"
import { Notification } from "../ui"
import type { CommonProps } from "@/@types/common"
import { cn } from "@/lib/utils"
import { ALERT_POPUP_COLOR } from "@/constants/socket-event.constant"


export interface Props extends CommonProps {
    maxNotiDisplayTime: number,
    title: string,
    description: string,
    onClick?: () => void,
    popupType: string,
}

const NotificationPopup = forwardRef<HTMLDivElement, Props>(
    (props, ref) => {
        const {
            maxNotiDisplayTime,
            title,
            description,
            onClick,
            popupType,
            ...rest
        } = props

        const {
            mainBgClass,
            mainBgOpacityClass,
            mainBorderClass,
            mainTextClass
        } = useMemo(() => {
            const result = {
                mainBgClass: '',
                mainBgOpacityClass: '',
                mainBorderClass: '',
                mainTextClass: '',
            }
            if (!popupType) {
                return result;
            }

            result.mainBgClass = ALERT_POPUP_COLOR[popupType]?.bgClass || '';
            result.mainBgOpacityClass = ALERT_POPUP_COLOR[popupType]?.bgOpacityClass || '';
            result.mainBorderClass = ALERT_POPUP_COLOR[popupType]?.borderClass || '';
            result.mainTextClass = ALERT_POPUP_COLOR[popupType]?.textClass || '';

            return result;
        }, [popupType]);

        return (
            <Notification
                {...rest}
                ref={ref}
                duration={maxNotiDisplayTime * 1000}
                // className="rounded-xl bg-red-600 border-red-600"
                className={cn("rounded-xl",
                    mainBgClass,
                    mainBorderClass
                )}
                width={400}
                closable
                {...onClick
                    ? { onClick: () => onClick() }
                    : undefined
                }
                closeButtonClassName="top-2 right-2"
            >
                <div className="-m-1">
                    <p className={cn("text-sm font-normal -p-2",
                        mainTextClass
                    )}>
                        {title}
                    </p>
                    <div
                        className={cn("w-full border border-white p-2 mt-2 rounded-md",
                            mainBgOpacityClass,
                        )}
                    >
                        <p className={cn("text-sm font-medium",
                            mainTextClass
                        )}>
                            {description}
                        </p>
                    </div>
                </div>
            </Notification>
        )
    }
)


NotificationPopup.displayName = 'NotificationPopup'

export default NotificationPopup
