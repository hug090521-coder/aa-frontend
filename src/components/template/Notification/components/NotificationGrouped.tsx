import { type NotificationGroupByActor } from "@/entities/Notification/types";
import NotificationStack from "./NotificationStack";
import { formatDateRelative } from "@/lib/utils";

type Props = {
    createdAt: string
    notifications: NotificationGroupByActor[],
    index: number
    onMarkAsRead: (id: string) => void;
}
export const NotificationGrouped = ({
    createdAt,
    notifications,
    index,
    onMarkAsRead,
}: Props) => {

    return (
        <div className='w-full flex flex-col gap-3 mt-4'
            key={index}
        >
            <p className='w-full flex items-center justify-center px-1 gap-1 text-black text-sm text-nowrap'>
                {formatDateRelative(createdAt)}
                <div className='w-full border-b border-dashed border-gray-200 h-1' />
            </p>
            <div className='flex flex-col gap-6 mb-4'>
                {notifications.map(noti =>
                    <NotificationStack
                        email={noti.email}
                        notifications={noti.notifications}
                        onMarkAsRead={onMarkAsRead}
                    />)
                }
            </div>
        </div>
    );
};