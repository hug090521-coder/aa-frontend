import { useEffect, useMemo, useState } from 'react';
import { usePermissions } from '@/entities/UserRole/service/userRoleService';
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'

import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { errorHandler } from '@/helpers/errorHandler';
import {
    type CreateUserRoleFormState,
    useCreateUserRoleService
} from '../service/createUserRoleService';
import { useTranslation } from 'react-i18next';


const createUserRoleFormSchema = z.object({
    name: z.string()
        .min(1, {
            message: "Trường bắt buộc",
        }),
    permissions: z.array(z.string()).nonempty("Trường bắt buộc"),
});

export const useCreateUserRoleModal = () => {
    const { t } = useTranslation();

    const createUserRoleForm = useForm<z.infer<typeof createUserRoleFormSchema>>({
        resolver: zodResolver(createUserRoleFormSchema),
        defaultValues: {
            name: "",
            permissions: []
        },
    });

    const [isOpendCreateUserRoleModal, setIsOpendCreateUserRoleModal] = useState<boolean>(false);
    const onOpenCreateUserRoleModalChange = (isOpend: boolean) => {
        createUserRoleForm.reset();   // clear here
        setIsOpendCreateUserRoleModal(isOpend);
    }

    const { data: permissions, isLoading: isLoadingPermissions } =
        usePermissions();

    const {
        mutateAsync,
        isPending: isPendingCreate,
        isSuccess: isSuccessCreate,
    } = useCreateUserRoleService();

    const isLoading = isLoadingPermissions || isPendingCreate;

    useEffect(() => {
        if (isSuccessCreate) {
            toast.push(
                <Notification
                    // title={t("success")}
                    type={'success'}
                >
                    Quyền đã được thêm thành công
                </Notification>
            )
        }
    }, [isSuccessCreate]);

    const submitForm: SubmitHandler<CreateUserRoleFormState> = async (
        values,
    ) => {
        try {
            await mutateAsync(values);
        } catch (error) {
            errorHandler(error);
        } finally {
            setIsOpendCreateUserRoleModal(false);
        }
    };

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


    return {
        createUserRoleForm,
        permissionOptions,
        isLoading,
        submitForm,
        isOpendCreateUserRoleModal,
        setIsOpendCreateUserRoleModal,
        onOpenCreateUserRoleModalChange,
    };
};
