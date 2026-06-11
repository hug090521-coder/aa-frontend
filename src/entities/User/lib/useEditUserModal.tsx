import { useRoles } from '@/entities/UserRole/service/userRoleService';
import { createSelectOptions } from '@/helpers/helpers';
import { z } from "zod";
import { checkRefId, type EditUserFormState, useEditUserService } from '../service/editUserService';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { Notification, toast } from '@/components/ui';
import { useTranslation } from 'react-i18next';
import { useUserGroupList } from '@/entities/UserGroup/service/userGroupService';
import { errorHandler } from '@/helpers/errorHandler';
import { USER_GROUP_STATUS } from '@/entities/UserGroup/types/user-group';

export const editUserFormSchema = z.object({
    id: z.string(),
    refId: z.string()
        .optional(),
    roleIds: z.array(z.string()),
    groupIds: z.array(z.string())
});

export const useEditUserModal = () => {
    const { t } = useTranslation();

    const { data: rolesData } = useRoles();
    const { data: groupsData } = useUserGroupList();

    const {
        mutateAsync: mutateAsyncEdit,
        isPending: isPendingEdit,
        isSuccess: isSuccessEdit,
        error: errorEditUser
    } = useEditUserService();

    const editUserForm = useForm<z.infer<typeof editUserFormSchema>>({
        resolver: zodResolver(editUserFormSchema),
        defaultValues: {
            id: "",
            refId: "",
            roleIds: [],
            groupIds: []
        },
    });

    const rolesOptions = createSelectOptions(rolesData);

    const groupsOptions = useMemo(() => {
        if (!groupsData) return [];
        return createSelectOptions(groupsData.filter(group => group.status === USER_GROUP_STATUS.ACTIVE));
    }, [groupsData])

    const submitForm: SubmitHandler<EditUserFormState> = async (
        values,
    ) => {
        if (values.refId) {
            const refIdValid = await checkRefId(values.id, values.refId);
            if (!refIdValid) {
                editUserForm.setError("refId", { message: t("user.modal.refIdInvalid") })
                return;
            }
        }

        try {
            await mutateAsyncEdit(values);
        } catch (error) {
            // errorHandler(error);
        }
    };


    useEffect(() => {
        if (errorEditUser) {
            const errorCode = (errorEditUser as any)?.response?.errors?.[0]?.code;
            if (errorCode) {
                editUserForm.setError('groupIds', {
                    message: t(`user.errors.${errorCode}`)
                })
            } else {
                errorHandler(errorEditUser);
            }
        }
    }, [errorEditUser, t])

    useEffect(() => {
        if (isSuccessEdit) {
            toast.push(
                <Notification
                    // title={t("common.updateSuccess")}
                    type={'success'}
                >
                    {t("user.modal.messageSuccess")}
                </Notification>
            )
        }
    }, [isSuccessEdit]);

    return {
        rolesOptions,
        groupsOptions,
        editUserForm,
        submitForm,
        isPendingEdit,
        isSuccessEdit,
    };
};
