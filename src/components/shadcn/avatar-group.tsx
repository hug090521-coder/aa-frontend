import CustomTooltip from "../template/CustomTooltip";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { getAvatarFallback, AVATAR_FALLBACK_SMALL_CLASSES } from "@/utils/avatar";

export interface IAvatar {
  avatarUrl?: string;
  fallbackName?: string;
}

interface Props {
  avatarData: IAvatar[];
  avatarSize?: number;
  limit?: number;
}

function AvatarGroup({ avatarData, avatarSize, limit }: Props) {
  return (
    <div className="flex -space-x-1 *:ring *:ring-white">
      {avatarData.map((avatar, index) => {
        if (limit && index === limit) {
          return (
            <Avatar
              className="ring-0"
              key={index}
              style={{
                width: avatarSize ?? 20,
                height: avatarSize ?? 20,
              }}
            >
              <AvatarFallback className={AVATAR_FALLBACK_SMALL_CLASSES}>
                +{avatarData.length - limit}
              </AvatarFallback>
            </Avatar>
          );
        }
        if (limit && index > limit) {
          return null;
        }
        return (
          <CustomTooltip key={index} title={avatar.fallbackName}>
            <Avatar
              className="ring-0"
              key={index}
              style={{
                width: avatarSize ?? 20,
                height: avatarSize ?? 20,
              }}
            >
              <AvatarImage className="" src={avatar.avatarUrl} alt="avatar" />
              {avatar.fallbackName && (
                <AvatarFallback className={AVATAR_FALLBACK_SMALL_CLASSES}>
                  {getAvatarFallback(avatar.fallbackName)}
                </AvatarFallback>
              )}
            </Avatar>
          </CustomTooltip>
        );
      })}
    </div>
  );
}

export default AvatarGroup;
