
import { MdOutlineEmojiEmotions } from "react-icons/md";
import { GrDocumentWord } from "react-icons/gr";
import { LuClock, LuSlidersHorizontal } from "react-icons/lu";
import { ConfigContent } from "./ConfigContent";
import { useEffect, useMemo, useState } from "react";
import { useConfigsByPageAndLimit } from "../service/configService";
import { type Alert, ALERT_TYPE } from "../types";
import useTranslation from "@/utils/hooks/useTranslation";
import { FiUsers } from "react-icons/fi";
import { useCurrentUser } from "@/entities/User/service/userService";
import { PermissionCode } from "@/@types/users";

export const Config = () => {
    const { data: userData } = useCurrentUser();
    
    const [typeConfig, setTypeConfig] = useState(ALERT_TYPE.Length);
    const [configData, setConfigData] = useState<Alert>();

    const {
        data: configs,
        isLoading,
        isError,
        isFetching,
    } = useConfigsByPageAndLimit(1, 100)


    const fetchedConfigs = useMemo(
        () => configs?.results ?? [],
        [configs?.results],
    );

    useEffect(() => {
        const fetchedConfigActive = fetchedConfigs.find(x => x.type === typeConfig)
        setConfigData(fetchedConfigActive || fetchedConfigs[0])
    }, [fetchedConfigs])

    // Check permissions cho mỗi config
    const configFilted = useMemo(() => {
        if (!userData) return;

        const configHasPermission = {
            [ALERT_TYPE.ConcurrentAccess]: PermissionCode.CCU_SETTINGS,
        }
        
        return fetchedConfigs.filter((config) => {
            if (config.type === ALERT_TYPE.ConcurrentAccess) {
                return Array.isArray(userData.permissions) && userData.permissions.includes(configHasPermission[config.type])
            }
            return true;
        })
    }, [userData, fetchedConfigs])

    return (
        <div className="flex gap-2 mt-4">
            <div className="flex flex-col w-1/5 gap-2 pr-2">
                {(configFilted ?? []).map((config, index) => {
                    return <MenuButton
                        key={index}
                        isActive={config.type === typeConfig}
                        type={config.type}
                        onClick={() => {
                            setTypeConfig(config.type)
                            setConfigData(config)
                        }}
                    />
                })}

            </div>
            <div className="flex flex-col w-4/5 pl-3">
                <ConfigContent
                    configId={configData?.id || ''}
                    type={typeConfig}
                    metadata={configData?.metadata}
                />
            </div>
        </div>
    )
}

const MenuButton = ({ type, isActive, onClick }:
    {
        type: string,
        isActive: boolean,
        onClick: () => void
    }
) => {
    const { t } = useTranslation();
    const switchMenuIcon = (type: string) => {
        switch (type) {
            case ALERT_TYPE.Emotion:
                return <MdOutlineEmojiEmotions className="text-xl" />
            case ALERT_TYPE.Length:
                return <LuSlidersHorizontal className="text-xl" />
            case ALERT_TYPE.Keywords:
                return <GrDocumentWord className="text-xl" />
            case ALERT_TYPE.Holdcall:
                return <LuClock className="text-xl" />
            case ALERT_TYPE.ConcurrentAccess:
                return <FiUsers className="text-xl" />
        }
    }
    return (
        <button
            onClick={onClick}
            className={`flex items-center justify-start w-full gap-2 p-3 text-black rounded-md hover:bg-gray-100
            ${isActive && 'bg-gray-100'}`}
        >
            {switchMenuIcon(type)}
            <span className="">
                {t(`menuConfigTab.${type}`)}
            </span>
        </button>
    )
}