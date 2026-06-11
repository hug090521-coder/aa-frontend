import { Avatar, AvatarFallback, AvatarImage } from "@/components/shadcn/avatar"
import { getAvatarFallback, AVATAR_FALLBACK_SMALL_CLASSES } from "@/utils/avatar"

type Props = {
    avatarUrl: string;
    fallback: string;
};

export const NotifycationAvatar = ({
    avatarUrl,
    fallback,
}: Props) => {
    return (
        <Avatar className="relative h-6 w-6">
            <AvatarImage
                src={avatarUrl}
                alt="avatar"
                className={"transition-opacity duration-200"}
            />
            <AvatarFallback className={AVATAR_FALLBACK_SMALL_CLASSES}>
                {getAvatarFallback(fallback)}
            </AvatarFallback>
        </Avatar>
    )
}