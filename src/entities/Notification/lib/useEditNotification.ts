
import { useForm } from 'react-hook-form';
import { z } from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { useEditNotificationService } from '../service/editNotificationService';
import useTranslation from '@/utils/hooks/useTranslation';
import { useMemo, useState } from 'react';
import { NotificationRecipientType } from '../types';


export const useEditNotification = () => {
    const { t } = useTranslation();

    const [recipientType, setRecipientType] = useState(NotificationRecipientType.ALL);

    const editNotificationSchema = useMemo(() => {
        return z.object({
            id: z.string(),
            title: z.string()
                .min(1, {
                    message: t("createNotificationModal.required"),
                }),
            message: z.string()
                .min(1, {
                    message: t("createNotificationModal.requiredMessage"),
                }),
            recipientGroupIds: z.array(z.string()),
        });
    }, [t])

    const editNotificationForm = useForm<z.infer<typeof editNotificationSchema>>({
        resolver: zodResolver(editNotificationSchema),
        defaultValues: {
            id: "",
            title: "",
            message: "",
            recipientGroupIds: [],
        },
    });

    const {
        mutateAsync,
        isPending: isLoading,
    } = useEditNotificationService();



    return {
        mutateAsync,
        editNotificationForm,
        isLoading,
        recipientType,
        setRecipientType,
    }
}