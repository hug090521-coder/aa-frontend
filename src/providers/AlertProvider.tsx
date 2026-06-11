import { PermissionCode, RoleCodes } from "@/@types/users";
import NotificationPopup from "@/components/shared/NotificationPopup";
import { toast } from "@/components/ui";
import { navigationRoutes } from "@/configs/navigation.config/navigationRoutes";
import { useMaxNotiDisplayTime } from "@/entities/Config/service/configService";
import { SOCKET_EVENT_TYPE } from "@/constants/socket-event.constant";
import { useCurrentUser, fetchCurrentUser } from "@/entities/User/service/userService";
import { useQueryClient } from "@tanstack/react-query";
import { useSocket } from "@/services/socket/useSocket";
import React, { useEffect, useRef, useState } from "react";
import AlertContext from "./context/AlertContext";
import { useTranslation } from "react-i18next";
import { useSettingStore } from "@/store/settingStore";
import { usePermissions } from "@/hooks/usePermissions";

export interface AlertContextType {
	maxNotiDisplayTime: number;     // seconds
}

export const DEFAULT_ALERT_TIME = 10;

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const { t } = useTranslation();
	const { socket } = useSocket();
	const { showAlertPopup } = useSettingStore((state) => state);
	const { hasPermission } = usePermissions();

	const maxNotiDisplayTimeRef = useRef<number>(DEFAULT_ALERT_TIME);
	const isAgentRef = useRef<boolean>(true);
	const hasViewPopupPermissionRef = useRef<boolean>(false);
	const showAlertPopupRef = useRef<boolean>(showAlertPopup);

	const [maxNotiDisplayTime, setMaxNotiDisplayTime] = useState<number>(DEFAULT_ALERT_TIME);

	const {
		data: currentUser,
	} = useCurrentUser();

	const {
		data: maxNotiDisplayTimeData,
	} = useMaxNotiDisplayTime();

	const onClickNotify = (id: string) => {
		window.open(`${navigationRoutes.silentMonitoringDetail(id)}`, "_blank");
	}

	const onAlert = async (message: any) => {
		const { event, data } = JSON.parse(message);
		if (event !== SOCKET_EVENT_TYPE.TRIGGER_POPUP) {
			return;
		}
		if (!hasViewPopupPermissionRef.current) return;

		// Always fetch latest user from DB before deciding
		let allowPopup = false;
		try {
			const freshUser = await fetchCurrentUser();
			allowPopup = freshUser?.receiveAlertPopup ?? false;
		} catch {
			allowPopup = currentUser?.receiveAlertPopup ?? false;
		}
		if (!allowPopup) return;

		const {
			callId,
			type,
			firstName,
			lastName,
			popupType,
		} = data;

		const {
			title,
			description,
		} = switchTitleAndDescription(type, `${firstName} ${lastName}`, popupType, t);
		const isCanClick = (!isAgentRef.current && ![SOCKET_EVENT_TYPE.MAX_IDLE_TIME, SOCKET_EVENT_TYPE.LIVE_CHAT].includes(type));

		toast.push(
			<NotificationPopup
				maxNotiDisplayTime={maxNotiDisplayTimeRef.current}
				title={title}
				description={description}
				{...(isCanClick
					? { onClick: () => onClickNotify(callId) }
					: undefined
				)}
				popupType={popupType}
			/>,
			{
				placement: "bottom-end",
				maxSnack: 5,
			},
		)
	}

	/* eslint-disable react-hooks/exhaustive-deps */
	useEffect(() => {
		if (socket) {
			socket.on("alert", onAlert);
			return () => {
				socket.off("alert", onAlert);
			};
		}
	}, [socket]);
	/* eslint-enable react-hooks/exhaustive-deps */

	useEffect(() => {
		if (maxNotiDisplayTimeData) {
			maxNotiDisplayTimeRef.current = maxNotiDisplayTimeData;
			setMaxNotiDisplayTime(maxNotiDisplayTimeData);
		}
	}, [maxNotiDisplayTimeData]);

	useEffect(() => {
		if (currentUser) {
			const checkIsAgent = currentUser.roles.some(role => [RoleCodes.CM, RoleCodes.Agent].includes(role.code));
			isAgentRef.current = checkIsAgent;
			hasViewPopupPermissionRef.current = hasPermission(PermissionCode.VIEW_ALERT_POPUP)
		}
	}, [currentUser, hasPermission])

	useEffect(() => {
		showAlertPopupRef.current = showAlertPopup;
	}, [showAlertPopup]);


	return <AlertContext.Provider
		value={{
			maxNotiDisplayTime: maxNotiDisplayTime,
		}}
	>
		{children}
	</AlertContext.Provider>;
};


const switchTitleAndDescription = (type: string, fullName: string, popupType: string, t: any) => {
	return {
		title: t("alertToastMessage.title", { fullName }),
		description: `${t(`alertToastMessage.warningLabel.${popupType}`)}: ${t(`alertToastMessage.description.${type}`)}`,
	};
};
