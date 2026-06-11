import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/shadcn/avatar";
import { cn } from "@/lib/utils";
import { getAvatarFallback, AVATAR_FALLBACK_CLASSES } from "@/utils/avatar";

type Props = {
  avatarSize?: number;
  avatarUrl: string;
  fallback: string;
  isAgentOnline?: boolean;
  onAvatarClick?: () => void;
};

function CallAvatar({
  avatarSize = 10,
  avatarUrl,
  fallback,
  isAgentOnline,
  onAvatarClick,  
}: Props) {
  return (
    <div
      className={cn(
        "relative h-fit",
        onAvatarClick && "group hover:cursor-pointer"
      )}
      onClick={onAvatarClick}
    >
      <Avatar className={`relative w-${avatarSize} h-${avatarSize}`}>
        <AvatarImage
          src={avatarUrl}
          alt="avatar"
          className={cn(
            "transition-opacity duration-200",
            onAvatarClick && "group-hover:opacity-60"
          )}
        />
        {/* Overlay */}
        {onAvatarClick && (
          <span className="pointer-events-none absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-full" />
        )}
        <AvatarFallback className={cn(AVATAR_FALLBACK_CLASSES, "w-11 h-11")}>
          {getAvatarFallback(fallback)}
        </AvatarFallback>
      </Avatar>

      <div
        className={cn(
          "absolute center p-[5px] -bottom-[1px] right-0 ring-2 ring-white rounded-full",
          isAgentOnline ? 'bg-[#3FBB46]' : 'bg-[#71717A]'
        )}
      />
    </div>  
  );
}

export default CallAvatar;
