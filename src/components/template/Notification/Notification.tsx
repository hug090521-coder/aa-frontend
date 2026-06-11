import { useEffect, useRef, useMemo, useCallback, useState } from 'react'
import classNames from 'classnames'
import withHeaderItem from '@/utils/hoc/withHeaderItem'
import Dropdown from '@/components/ui/Dropdown'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import NotificationAvatar from './NotificationAvatar'
import NotificationToggle from './NotificationToggle'
import { HiOutlineMailOpen, HiOutlineMail } from 'react-icons/hi'
import isLastChild from '@/utils/isLastChild'
import useResponsive from '@/utils/hooks/useResponsive'

import type { DropdownRef } from '@/components/ui/Dropdown'
import { useTranslation } from 'react-i18next'
import { useCountNotificationNewService } from '@/entities/Notification/service/userNotificationService'
import { NotificationTriggerType, type Notification } from '@/entities/Notification/types'
import { useSocket } from '@/services/socket/useSocket'
import { useNotificationBell } from '@/entities/Notification/lib/useNotificationBell'
import { NotificationGrouped } from './components/NotificationGrouped'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/tabs"
import { formatDatetimeNow, formatTotalCall } from '@/lib/utils'
import CustomTooltip from '../CustomTooltip'
import { SOCKET_EVENT_TYPE } from '@/constants/socket-event.constant'
import { PermissionCode } from '@/@types/users'
import { usePermissions } from '@/hooks/usePermissions'

const notificationHeight = 'h-[450px]'

const _Notification = ({ className }: { className?: string }) => {
    const { t } = useTranslation();
    // const { socket } = useSocket();

    const { hasPermission } = usePermissions();

    const hasViewNotiPermission = hasPermission(PermissionCode.READ_NOTIFICATION)
    // const hasViewWarningPermission = hasPermission(PermissionCode.VIEW_ALERT_LIST)

    const { larger } = useResponsive();

    const scrollRef = useRef<HTMLDivElement | null>(null);
    const notificationDropdownRef = useRef<DropdownRef>(null)
    const refetchTimerRef = useRef<NodeJS.Timeout | null>(null);
    const totalNotifyNewRef = useRef<number>(0);
    const messageRefs = useRef<{ [key: string]: HTMLSpanElement | null }>({});

    const [expandedMessages, setExpandedMessages] = useState<{ [key: string]: boolean }>({});
    const [showReadMore, setShowReadMore] = useState<{ [key: string]: boolean }>({});


    const {
        activeTab,
        setActiveTab,
        notificationManuals,
        notificationGroupByCreatedAts,
        loadNotifications,
        resetState,
        debouncedReloadNotification,
        isReadAllAuto,
        isReadAllManual,
        onMarkAsReadNotificationAuto,
        onMarkAsReadNotificationManual,
        onMarkAllAsRead,

    } = useNotificationBell()

    const {
        data: countNoti,
        refetch: refetchCountNotification
    } = useCountNotificationNewService();


    const totalNotifyNew = useMemo<number>(() => {
        let total = 0;
        if (hasViewNotiPermission) {
            total += (countNoti?.totalManualNew ?? 0);
        }
        // if (hasViewWarningPermission) {
        //     total += (countNoti?.totalAutoNew ?? 0);
        // }
        return total;
    }, [countNoti, hasViewNotiPermission])

    const totalManualNotify = useMemo<number>(() => {
        return countNoti?.totalManual ?? 0;
    }, [countNoti])

    const totalAutoNotify = useMemo<number>(() => {
        return countNoti?.totalAuto ?? 0;
    }, [countNoti])


    const onNotificationOpen = async (open: boolean) => {
        if (open) {
            loadNotifications();
        } else {
            resetState();
            setExpandedMessages({});
            setShowReadMore({});
        }
    }

    useEffect(() => {
        // Check if message is truncated - only check for new items that haven't been checked yet
        notificationManuals.forEach((item) => {
            // Skip if already checked or if message is currently expanded
            if (showReadMore[item.id] !== undefined || expandedMessages[item.id]) {
                return;
            }

            const element = messageRefs.current[item.id];
            if (element) {
                const isTruncated = element.scrollHeight > element.clientHeight;
                if (isTruncated) {
                    setShowReadMore(prev => ({ ...prev, [item.id]: true }));
                }
            }
        });
    }, [notificationManuals, showReadMore, expandedMessages]);

    const toggleExpand = (id: string) => {
        setExpandedMessages(prev => ({ ...prev, [id]: !prev[id] }));
    };


    const handleScroll = () => {
        const element = scrollRef.current;
        if (element) {
            if (element.scrollTop + element.clientHeight >= element.scrollHeight - 1) {
                debouncedReloadNotification();
            }
        }
    };

    const isMailOpen = useMemo(() => {
        if (activeTab === NotificationTriggerType.MANUAL) {
            return isReadAllManual;
        }
        if (activeTab === NotificationTriggerType.AUTO) {
            return isReadAllAuto;
        }
        return true;
    }, [isReadAllAuto, isReadAllManual, activeTab])


    // const onAlert = (message: any) => {
    //     const { event } = JSON.parse(message);
    //     if ([SOCKET_EVENT_TYPE.WARNING, SOCKET_EVENT_TYPE.TRIGGER_POPUP].includes(event)) {
    //         setTimeout(() => {
    //             refetchCountNotification();
    //         }, 1000);
    //     }
    // }

    // useEffect(() => {
    //     if (socket) {
    //         socket.on("alert", onAlert);
    //         return () => {
    //             socket.off("alert", onAlert);
    //         };
    //     }
    // }, [socket]);

    const defaultTab = useMemo(() => {
        if (hasViewNotiPermission) return NotificationTriggerType.MANUAL;
        // if (hasViewWarningPermission) return NotificationTriggerType.AUTO;
        return undefined; // hoặc null nếu muốn khi không có permission thì không chọn tab nào
    }, [hasViewNotiPermission]);

    return (
        <Dropdown
            ref={notificationDropdownRef}
            renderTitle={
                <NotificationToggle
                    count={totalNotifyNew}
                    className={className}
                />
            }
            menuClass="w-[420px]"
            placement={larger.md ? 'bottom-end' : 'bottom'}
            onOpen={onNotificationOpen}
        >
            <Dropdown.Item variant="header">
                <div className="relative flex items-center justify-between mb-1 ">
                    <CustomTooltip title={t("notification.markAllAsRead")}>
                        <Button
                            variant="plain"
                            // shape="circle"
                            size="sm"
                            icon={isMailOpen
                                ? <HiOutlineMailOpen className="text-xl" />
                                : <HiOutlineMail className="text-xl" />
                            }
                            className='absolute -top-1 right-2 '
                            onClick={() => !isMailOpen && onMarkAllAsRead()}
                        >
                            {!isMailOpen &&
                                <div className="absolute top-2.5 right-3.5 h-2 w-2 bg-red-500 rounded-full" />
                            }
                        </Button>
                    </CustomTooltip>
                    <Tabs
                        defaultValue={defaultTab}
                        onValueChange={(val) => setActiveTab(val)}
                        className='w-full'
                    >
                        <TabsList className="flex gap-2 w-fit ">
                            {
                                hasViewNotiPermission &&
                                <TabsTrigger value={NotificationTriggerType.MANUAL} >
                                    {t("notification.titleManual")} ({formatTotalCall(totalManualNotify)})
                                </TabsTrigger>
                            }
                            {/* {
                                hasViewWarningPermission &&
                                <TabsTrigger value={NotificationTriggerType.AUTO} >
                                    {t("notification.titleAuto")} ({formatTotalCall(totalAutoNotify)})
                                </TabsTrigger>
                            } */}
                        </TabsList>
                        <div
                            className={classNames('overflow-y-auto', notificationHeight)}
                            ref={scrollRef}
                            onScroll={handleScroll}
                        >
                            {
                                hasViewNotiPermission &&
                                <TabsContent value={NotificationTriggerType.MANUAL}
                                    className="w-full"
                                >
                                    {notificationManuals.length > 0 &&
                                        notificationManuals.map((item, index) => (
                                            <div key={item.id}>
                                                <div
                                                    className={classNames(`relative rounded-xl flex px-4 py-3 `,
                                                        !item.read && 'bg-gray-50 hover:bg-gray-100 active:bg-gray-100 cursor-pointer ',
                                                    )}
                                                    onClick={() => !item.read && onMarkAsReadNotificationManual(item.id)}
                                                >
                                                    <div>
                                                        <NotificationAvatar
                                                            type={item.type === 'warning' ? 2 : 3}
                                                            image=""
                                                            target={""}
                                                            status=''
                                                        />
                                                    </div>
                                                    <div className="mx-3 flex-1">
                                                        <div>
                                                            <span className="font-semibold heading-text break-all line-clamp-5">
                                                                {item.title}
                                                            </span>
                                                            <span
                                                                ref={(el) => messageRefs.current[item.id] = el}
                                                                className={classNames('break-all', !expandedMessages[item.id] && 'line-clamp-5')}
                                                            >
                                                                {item.message}
                                                            </span>
                                                            {showReadMore[item.id] && (
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        toggleExpand(item.id);
                                                                    }}
                                                                    className="text-primary text-xs font-medium hover:underline mt-1"
                                                                >
                                                                    {expandedMessages[item.id]
                                                                        ? t("notification.showLess")
                                                                        : t("notification.showMore")}
                                                                </button>
                                                            )}
                                                        </div>
                                                        <span className="text-xs text-primary">{formatDatetimeNow(item.createdAt)}</span>
                                                    </div>
                                                    {!item.read &&
                                                        <Badge
                                                            className="absolute bottom-4 ltr:right-4 rtl:left-4 mt-1.5"
                                                            innerClass={`bg-primary`}
                                                        />
                                                    }
                                                </div>
                                                {!isLastChild(notificationManuals, index) ? (
                                                    <div className="border-b border-gray-200  my-2" />
                                                ) : (
                                                    ''
                                                )}
                                            </div>
                                        ))}
                                </TabsContent>
                            }
                            {/* {
                                hasViewWarningPermission &&
                                <TabsContent value={NotificationTriggerType.AUTO}
                                    className="w-full"
                                >
                                    {notificationGroupByCreatedAts.length > 0 &&
                                        notificationGroupByCreatedAts.map((notiGrouped, index) =>
                                            <NotificationGrouped
                                                createdAt={notiGrouped.createdAt}
                                                notifications={notiGrouped.notifications}
                                                index={index}
                                                onMarkAsRead={(id) => onMarkAsReadNotificationAuto(id)}
                                            />
                                        )}
                                </TabsContent>
                            } */}
                        </div>
                    </Tabs>
                </div>
            </Dropdown.Item>
            {/* <ScrollBar
                className={classNames('overflow-y-auto', notificationHeight)}
            >
                {loading && (
                    <div
                        className={classNames(
                            'flex items-center justify-center',
                            notificationHeight,
                        )}
                    >
                        <Spinner size={40} />
                    </div>
                )}
                {notifications.length === 0 && (
                    <div
                        className={classNames(
                            'flex items-center justify-center',
                            notificationHeight,
                        )}
                    >
                        <div className="text-center">
                            <img
                                className="mx-auto mb-2 max-w-[150px]"
                                src="/img/others/no-notification.png"
                                alt="no-notification"
                            />
                            <h6 className="font-semibold">{t("notification.noNotification")}</h6>
                            <p className="mt-1">{t("notification.pleaseTryAgain")}</p>
                        </div>
                    </div>
                )}
            </ScrollBar> */}
            {/* <Dropdown.Item variant="header">
                <div className="pt-4">
                    <Button
                        block
                        variant="solid"
                    // onClick={handleViewAllActivity}
                    >
                        {t("notification.viewAllActivity")}
                    </Button>
                </div>
            </Dropdown.Item> */}
        </Dropdown>
    )
}

const Notification = withHeaderItem(_Notification)

export default Notification
