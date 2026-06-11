import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { NotifycationAvatar } from "./NotifycationAvatar";
import { FaChevronDown, FaChevronUp } from "react-icons/fa6";
import { NotificationItem } from "./NotificationItem";
import { type Notification } from "@/entities/Notification/types";
import { useTranslation } from "react-i18next";
import { getFullname } from "@/entities/UserGroup/util/util";


type Props = {
    email: string;
    notifications: Notification[];
    onMarkAsRead: (id: string) => void;
};

export default function NotificationStack({
    email,
    notifications,
    onMarkAsRead,
}: Props) {
    const { t } = useTranslation();

    const [expanded, setExpanded] = useState(false);
    const mainNotif = notifications[0];
    const stacked = notifications.slice(1);

    const fullname = useMemo(() => {
        if (!mainNotif) {
            return "";
        }
        return getFullname(
            mainNotif.actor?.firstName ?? "",
            mainNotif.actor?.lastName ?? "",
            email
        );
    }, [mainNotif])

    return (
        <div className="bg-white rounded-xl p-1.5 w-full space-y-2 relative overflow-visible">
            {/* Header */}
            <div className="flex justify-between items-center w-full">
                <div className="flex gap-2 items-start">
                    <NotifycationAvatar
                        avatarUrl={mainNotif.actor?.avatarUrl || ""}
                        fallback={fullname}
                    />
                    <span className="text-sm text-gray-800 line-clamp-2">
                        {/* {t("notification.warningTitleFirst")} */}
                        <b className="mr-1">{fullname}</b>
                        {t("notification.warningTitleLast")}
                    </span>
                </div>
                <button
                    className="text-primary flex gap-1 items-start justify-end text-xs hover:underline w-fit text-nowrap ml-3"
                    onClick={() => setExpanded(!expanded)}
                >
                    {expanded ? t("notification.showLess") : t("notification.showMore")}
                    {expanded ? <FaChevronUp /> : <FaChevronDown />}
                </button>
            </div>

            {/* Notifications container */}
            <div className="relative">
                {/* Main notification */}
                <motion.div
                    layout
                // className="bg-gray-50 rounded-lg p-3 border border-gray-200  shadow-sm z-20 relative"
                >
                    <NotificationItem
                        label={mainNotif.message}
                        time={mainNotif.createdAt}
                        read={mainNotif.read}
                        onMarkAsRead={() => onMarkAsRead(mainNotif.id)}
                    />
                </motion.div>

                {/* Stacked previews when collapsed */}
                <AnimatePresence initial={false} >
                    {!expanded &&
                        stacked.slice(0, 2).map((n, i) => (
                            <motion.div
                                key={n.id}
                                initial={{ opacity: 0, y: -10 }}
                                animate={{
                                    opacity: 0.6,         // 0.6 - i * 0.1
                                    scale: 1 - ((i + 1) * 0.05),        // width giảm dần
                                    y: (i + 1) * 8,
                                }}
                                exit={{ opacity: 0, scale: 0.9, y: 0 }}
                                transition={{ duration: 0.3 }}
                                className="absolute top-6 left-0 right-0 bg-gray-200 border border-gray-400 rounded-lg p-3 "
                                style={{ zIndex: 10 - i }}
                            />
                        ))}
                </AnimatePresence>

                {/* Full list when expanded */}
                <AnimatePresence>
                    {expanded && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.4, ease: "easeInOut" }}
                            className="mt-2 space-y-2 overflow-hidden"
                        >
                            {stacked.map((n, i) => (
                                <motion.div
                                    key={n.id}
                                    layout
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                // className="bg-gray-50 rounded-lg p-3 border border-gray-200 shadow-sm flex justify-between items-center"
                                >
                                    <NotificationItem
                                        label={n.message}
                                        time={n.createdAt}
                                        read={n.read}
                                        onMarkAsRead={() => onMarkAsRead(n.id)}
                                    />
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
