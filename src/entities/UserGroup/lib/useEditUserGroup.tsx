import { useEffect, useMemo } from 'react';
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { type EditUserGroupFormState, } from '../types/user-group';
import useTranslation from '@/utils/hooks/useTranslation';
import { type User } from '@/@types/users';
import { getFullname } from '../util/util';
import { useEditUserGroupService } from '../service/editUserGroupService';

export const useEditUserGroup = () => {
    const { t } = useTranslation();

    const editUserGroupSchema = z.object({
        groupId: z.string(),
        name: z.string()
            .min(1, {
                message: t("userGroup.createModal.requiredName"),
            }),
        code: z.string()
            .optional(),
        status: z.string(),
        leaderIds: z.array(z.string()),
        memberIds: z.array(z.string()),
    });

    const editUserGroupForm = useForm<z.infer<typeof editUserGroupSchema>>({
        resolver: zodResolver(editUserGroupSchema),
        defaultValues: {
            groupId: "",
            name: "",
            code: "",
            status: "",
            leaderIds: [],
            memberIds: [],
        },
    });


    const {
        mutateAsync,
        isPending: isPendingEdit,
        isSuccess,
        error: errEditGroup,
    } = useEditUserGroupService();

    useEffect(() => {
        if (!errEditGroup) return;

        const groupNameExistsCode = (errEditGroup as any)?.response?.errors?.[0]?.code;
        switch (groupNameExistsCode) {
            case 'USER_GROUP_NAME_EXISTS':
                editUserGroupForm.setError('name', {
                    message: t("userGroup.createModal.messageErrorGroupNameExists")
                })
                break;
            case 'USERS_ALREADY_IN_GROUP': {
                const userErrors = (errEditGroup as any)?.response?.errors?.[0]?.data;
                if (Array.isArray(userErrors)) {
                    const userErrorsStr = userErrors.map(user => {
                        const { firstName, lastName, email } = user.user as User;
                        return getFullname(firstName, lastName, email)
                    }).join(', ');
                    if (userErrorsStr) {
                        editUserGroupForm.setError('memberIds', {
                            message: t("userGroup.createModal.messageErrorMember", { "user-name": userErrorsStr })
                        })
                    }
                }
                break;
            }
            default:
                break;
        }
    }, [errEditGroup, editUserGroupForm, t])

    useEffect(() => {
        if (isSuccess) {
            toast.push(
                <Notification
                    // title={t("common.updateSuccess")}
                    type={'success'}
                >
                    {t("userGroup.editModal.messageSuccess")}
                </Notification>
            );
        }
    }, [isSuccess]);

    const submitForm: SubmitHandler<EditUserGroupFormState> = async (
        values,
    ) => {
        try {
            await mutateAsync(values);
        } catch (error) {
            // errorHandler(error);
        } finally {
            // setIsOpenModal(false);
        }
    };



    return {
        editUserGroupForm,
        isLoading: isPendingEdit,
        isSuccess,
        submitForm,
    };
};
