import { useEffect, useRef, useState } from "react";
import { getAllNotifications, useMakeNotificationAllReadService, useMakeNotificationReadService } from "../service/userNotificationService";
import { type NotificationGroupByCreatedAt, type Notification, NotificationTriggerType } from "../types";
import { debounce, groupBy } from 'lodash';
import dayjs from "dayjs";

const limit = 100;

const groupByDateThenActor = (notifications: Notification[]): NotificationGroupByCreatedAt[] => {
    // B1: group theo ngày (dựa trên createdAt timestamp)
    const groupedByDate = groupBy(notifications, (notif) => dayjs(notif.createdAt).format('YYYY-MM-DD'));

    // B2: với mỗi ngày, group tiếp theo actor.email
    const result: NotificationGroupByCreatedAt[] = Object.entries(groupedByDate).map(
        ([date, notifsInDay]) => {
            const groupedByActor = groupBy(notifsInDay, (notif) => notif?.actor?.email);

            const actorGroups = Object.entries(groupedByActor).map(([email, list]) => {
                // const { firstName, lastName } = list?.[0]?.actor;
                return {
                    email,
                    // firstname: firstName.trim(),
                    // lastname: lastName.trim(),
                    notifications: list,
                };
            });

            return {
                createdAt: date,
                notifications: actorGroups,
            };
        }
    );
    return result;
}

export const useNotificationBell = () => {

    const [page, setPage] = useState(1);
    const [activeTab, setActiveTab] = useState<string>(NotificationTriggerType.MANUAL);

    const [notificationManuals, setNotificationManuals] = useState<Notification[]>([])
    const [notificationAutos, setNotificationAutos] = useState<Notification[]>([])
    const [notificationGroupByCreatedAts, setNotificationGroupByCreatedAts] = useState<NotificationGroupByCreatedAt[]>([])

    const [hasMore, setHasMore] = useState(true);

    const [isReadAllManual, setIsReadAllManual] = useState(false);
    const [isReadAllAuto, setIsReadAllAuto] = useState(false);

    const isFetching = useRef(false);

    const {
        mutateAsync: makeNotificationRead
    } = useMakeNotificationReadService();

    const {
        mutateAsync: makeNotificationAllRead
    } = useMakeNotificationAllReadService();


    const resetState = () => {
        setPage(1);
        setNotificationManuals([]);
        setNotificationAutos([]);
        setHasMore(true);
    }

    const loadNotifications = async () => {
        const {
            hasMore,
            notificationAuto,
            notificationManual,
        } = await getAllNotifications(page, limit);

        setPage(prev => prev + 1);
        setHasMore(hasMore);
        setNotificationManuals(notificationManual);
        setNotificationAutos(prev => [...prev, ...notificationAuto]);
    };


    const reloadNotification = async () => {
        if (!hasMore || isFetching.current) return;
        isFetching.current = true;

        loadNotifications()
            .finally(() => {
                isFetching.current = false;
            });
    };

    const debouncedReloadNotification = debounce(reloadNotification, 500);


    const onMarkAsReadNotificationManual = (id: string) => {
        makeNotificationRead(id);
        setNotificationManuals(prev => prev.map(notify => ({
            ...notify,
            ...(notify.id === id && {
                ...notify,
                read: true,
            })
        })));
    };

    const onMarkAsReadNotificationAuto = (id: string) => {
        makeNotificationRead(id);
        setNotificationAutos(prev => prev.map(notify => ({
            ...notify,
            ...(notify.id === id && {
                ...notify,
                read: true,
            })
        })));
    }

    const onMarkAllAsRead = async () => {
        makeNotificationAllRead(activeTab);
        if (activeTab === NotificationTriggerType.MANUAL) {
            setNotificationManuals(prev => prev.map(notify => ({
                ...notify,
                read: true,
            })));
        }
        if (activeTab === NotificationTriggerType.AUTO) {
            setNotificationAutos(prev => prev.map(notify => ({
                ...notify,
                read: true,
            })));
        }
    }

    useEffect(() => {
        if (notificationAutos.length > 0) {
            const notificationsGrouped = groupByDateThenActor(notificationAutos);
            console.log('notificationsGrouped = ', notificationsGrouped);
            setNotificationGroupByCreatedAts(notificationsGrouped);

            const isReadAll = notificationAutos.every(noti => noti.read);
            setIsReadAllAuto(isReadAll);
        }
    }, [notificationAutos])


    useEffect(() => {
        if (notificationManuals.length > 0) {
            const isReadAll = notificationManuals.every(noti => noti.read);
            setIsReadAllManual(isReadAll);
        } else {
            setIsReadAllManual(true);
        }
    }, [notificationManuals])


    return {
        activeTab,
        setActiveTab,
        notificationManuals,
        notificationGroupByCreatedAts,
        debouncedReloadNotification,
        loadNotifications,
        resetState,

        isReadAllAuto,
        isReadAllManual,
        onMarkAsReadNotificationAuto,
        onMarkAsReadNotificationManual,
        onMarkAllAsRead,
    }
}