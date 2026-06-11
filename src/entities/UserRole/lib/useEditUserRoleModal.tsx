import { usePermissions } from '@/entities/UserRole/service/userRoleService';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from "zod";
import { useEditUserRoleService } from '../service/editUserRoleService';
import { Notification, toast } from '@/components/ui';
import { useTranslation } from 'react-i18next';

export const useEditUserRoleModal = () => {
    const { t } = useTranslation();

    const editUserRoleFormSchema = useMemo(() => z.object({
    id: z.string(),
    name: z.string()
        .min(1, {
            message: "Trường bắt buộc",
        }),
    permissions: z.array(z.string()).nonempty(t('user.roleManagement.errorMessage.required')),
    }),[t])

    const { data: permissions } = usePermissions();

    const {
        mutateAsync: mutateAsyncEdit,
        isPending: isPendingEdit,
        isSuccess: isSuccessEdit,
    } = useEditUserRoleService();

    const editUserRoleForm = useForm<z.infer<typeof editUserRoleFormSchema>>({
        resolver: zodResolver(editUserRoleFormSchema),
        defaultValues: {
            id: "",
            name: "",
            permissions: []
        },
    });

    const permissionOptions = useMemo(
        () =>
            (permissions || [])?.map((permission) =>
                permission === '*'
                    ? { label: 'ALL', value: permission }
                    : {
                        label: permission,
                        value: permission,
                    },
            ),
        [permissions],
    );

    useEffect(() => {
        if (isSuccessEdit) {
            toast.push(
                <Notification
                    // title={t("common.updateSuccess")}
                    type={'success'}
                >
                    {t("user.roleManagement.editSuccess")}
                </Notification>
            )
        }
    }, [isSuccessEdit]);

    return {
        isPendingEdit,
        permissionOptions,
        editUserRoleForm,
        mutateAsyncEdit,
    };
};
