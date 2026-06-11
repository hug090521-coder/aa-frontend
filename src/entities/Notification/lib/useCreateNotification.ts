
import { useForm, } from 'react-hook-form';
import { z } from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateNotificationService } from '../service/createNotificationService';
import useTranslation from '@/utils/hooks/useTranslation';
import { useMemo, useState } from 'react';
import { NotificationRecipientType } from '../types';
import { useUserGroupByUser } from '@/entities/SeatingManagement/service/seatService';
import { createSelectOptions } from '@/helpers/helpers';
import { USER_GROUP_STATUS } from '@/entities/UserGroup/types/user-group';


export const useCreateNotification = () => {
    const { t } = useTranslation();

    const [recipientType, setRecipientType] = useState(NotificationRecipientType.ALL_USERS);

    const createNotificationSchema = useMemo(() => {
        return z.object({
            title: z.string()
                .min(1, {
                    message: t("createNotificationModal.required"),
                }),
            message: z.string()
                .min(1, {
                    message: t("createNotificationModal.requiredMessage"),
                }),
            recipientGroupIds: z.array(z.string()),
            // type: z.string()
            //     .min(1, {
            //         message: "Trường bắt buộc",
            //     }),
        });
    }, [t])

    const createNotificationForm = useForm<z.infer<typeof createNotificationSchema>>({
        resolver: zodResolver(createNotificationSchema),
        defaultValues: {
            title: "",
            message: "",
            recipientGroupIds: [],
            // type: ""
        },
    });

    const {
        mutateAsync,
        isPending: isLoading,
    } = useCreateNotificationService();

    const {
        data: groups,
    } = useUserGroupByUser(USER_GROUP_STATUS.ACTIVE);

    const groupOptions = useMemo(() => {
        if (!groups) {
            return [];
        }
        return createSelectOptions(groups);
    }, [groups])

    // const typeOptions = useMemo(() => ([
    //     {
    //         value: 'info',
    //         label: 'info',
    //     },
    //     {
    //         value: 'warning',
    //         label: 'warning',
    //     },
    //     {
    //         value: 'error',
    //         label: 'error',
    //     },
    // ]), [])


    return {
        mutateAsync,
        createNotificationForm,
        isLoading,
        recipientType,
        setRecipientType,
        groupOptions,
    }
}