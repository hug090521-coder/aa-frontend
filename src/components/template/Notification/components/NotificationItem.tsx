import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { IoIosInformationCircle } from "react-icons/io";

type Props = {
    label: string;
    time: number;
    read: boolean | undefined;
    onMarkAsRead: () => void;
};


export const NotificationItem = ({
    label,
    time,
    read,
    onMarkAsRead,
}: Props) => {


    return (
        <div
            onClick={() => !read && onMarkAsRead()}
            className={cn("bg-white rounded-lg p-2 border border-gray-300 z-40 relative flex justify-between items-center",
                !read && "hover:bg-gray-50 cursor-pointer",
            )} >
            <div className="flex items-center gap-2">
                <span className="relative w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full">
                    <IoIosInformationCircle className="w-4 h-4 text-primary" />
                    {!read &&
                        <div className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full" />
                    }
                </span>
                <span className="font-medium">{label}</span>
            </div>
            <span className="text-sm text-gray-500">
                {dayjs(time).format("HH:mm")}
            </span>
        </div>
    )
}