import { forwardRef, useCallback, useState } from 'react'
import classNames from 'classnames'
import useTimeout from '../hooks/useTimeout'
import CloseButton from '../CloseButton'
import StatusIcon from '../StatusIcon'
import type { CommonProps, TypeAttributes } from '../@types/common'
import type { ReactNode, MouseEvent } from 'react'
import { cn } from '@/lib/utils'

export interface NotificationProps extends CommonProps {
    closable?: boolean
    customIcon?: ReactNode | string
    duration?: number
    onClose?: (e: MouseEvent<HTMLSpanElement>) => void
    title?: string
    triggerByToast?: boolean
    type?: TypeAttributes.Status
    width?: number | string
    closeButtonClassName?: string
    onClick?: () => void
}

const Notification = forwardRef<HTMLDivElement, NotificationProps>(
    (props, ref) => {
        const {
            className,
            children,
            closable = false,
            closeButtonClassName,
            customIcon,
            duration = 3000,
            onClose,
            onClick,
            style,
            title,
            triggerByToast,
            type,
            width = 350,
            ...rest
        } = props

        const [display, setDisplay] = useState('show')

        const { clear } = useTimeout(
            onClose as () => void,
            duration,
            duration > 0,
        )

        const handleClose = useCallback(
            (e: MouseEvent<HTMLSpanElement>) => {
                setDisplay('hiding')
                onClose?.(e)
                clear()
                if (!triggerByToast) {
                    setTimeout(() => {
                        setDisplay('hide')
                    }, 400)
                }
            },
            [onClose, clear, triggerByToast],
        )

        const handleClick = (e: MouseEvent<HTMLSpanElement>) => {
            if (!onClick) {
                return;
            }
            onClick();
            handleClose(e);
        }

        const notificationClass = classNames('notification', className)

        if (display === 'hide') {
            return null
        }

        return (
            <div
                ref={ref}
                {...rest}
                className={cn(notificationClass, "z-[9999]")}
                style={{ width: width, ...style }}
            >
                <div
                    onClick={(e) => { if (onClick) handleClick(e) }}
                    className={classNames(
                        'notification-content',
                        !children && 'no-child',
                        onClick && 'cursor-pointer'
                    )}
                >
                    {type && !customIcon ? (
                        <div className="mr-3 mt-0.5">
                            <StatusIcon type={type} />
                        </div>
                    ) : null}
                    {customIcon && <div className="mr-3">{customIcon}</div>}
                    <div className="mr-4">
                        {title && (
                            <div
                                className={classNames(
                                    'notification-title',
                                    children && 'mb-2',
                                )}
                            >
                                {title}
                            </div>
                        )}
                        <div className="notification-description">
                            {children}
                        </div>
                    </div>
                </div>
                {closable && (
                    <CloseButton
                        className={classNames(
                            "notification-close",
                            closeButtonClassName && closeButtonClassName
                        )}
                        absolute={true}
                        onClick={handleClose}
                    />
                )}
            </div>
        )
    },
)

Notification.displayName = 'Notification'

export default Notification
