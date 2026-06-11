import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/shadcn/avatar";
import { cn } from "@/lib/utils";
import { getAvatarFallback, AVATAR_FALLBACK_CLASSES } from "@/utils/avatar";

type Props = {
  avatarUrl: string;
  fallback: string;
  isAgentOnline?: boolean;
  onAvatarClick?: () => void;
};

function AgentAvatar({ avatarUrl, fallback, isAgentOnline, onAvatarClick }: Props) {
  return (
    <div
      className={cn("relative", onAvatarClick && "group hover:cursor-pointer")}
      onClick={onAvatarClick}
    >
      <Avatar className="relative">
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
        <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
          {getAvatarFallback(fallback)}
        </AvatarFallback>
      </Avatar>
      <div
        className={cn(
          "absolute center p-[5px] bottom-[1px] right-[2px] ring-2 ring-white rounded-full",
          `bg-[#3FBB46]`
        )}
        style={isAgentOnline ? { display: "block" } : { display: "none" }}
      ></div>
    </div>
  );
}

export default AgentAvatar;
