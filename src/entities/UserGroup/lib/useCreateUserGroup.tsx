import { useEffect, useMemo, useState } from 'react';
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { useUserList } from '../service/userGroupService';
import { useCreateUserGroupService } from '../service/createUserGroupService';
import { USER_GROUP_STATUS, type CreateUserGroupFormState } from '../types/user-group';
import useTranslation from '@/utils/hooks/useTranslation';
import { RoleCodes, type User } from '@/@types/users';
import { getFullname } from '../util/util';

export const useCreateUserGroup = () => {
    const { t } = useTranslation();

    const createUserGroupSchema = z.object({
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

    const createUserGroupForm = useForm<z.infer<typeof createUserGroupSchema>>({
        resolver: zodResolver(createUserGroupSchema),
        defaultValues: {
            name: "",
            code: "",
            status: USER_GROUP_STATUS.INACTIVE,
            leaderIds: [],
            memberIds: [],
        },
    });

    const [isOpenModal, setIsOpenModal] = useState<boolean>(false);

    const onOpenChange = (isOpend: boolean) => {
        createUserGroupForm.reset();
        setIsOpenModal(isOpend);
    }

    const {
        data: usersData,
        isLoading: isLoadingUsers
    } = useUserList();

    const {
        mutateAsync,
        isPending: isPendingCreate,
        isSuccess: isSuccessCreate,
        error: errCreateGroup,
    } = useCreateUserGroupService();

    const isLoading = isLoadingUsers || isPendingCreate;


    useEffect(() => {
        if (!errCreateGroup) return;

        const groupNameExistsCode = (errCreateGroup as any)?.response?.errors?.[0]?.code;
        switch (groupNameExistsCode) {
            case 'USER_GROUP_NAME_EXISTS':
                createUserGroupForm.setError('name', {
                    message: t("userGroup.createModal.messageErrorGroupNameExists")
                })
                break;
            case 'USERS_ALREADY_IN_GROUP': {
                const userErrors = (errCreateGroup as any)?.response?.errors?.[0]?.data;
                if (Array.isArray(userErrors)) {
                    const userErrorsStr = userErrors.map(user => {
                        const { firstName, lastName, email } = user.user as User;
                        return getFullname(firstName, lastName, email)
                    }).join(', ');
                    if (userErrorsStr) {
                        createUserGroupForm.setError('memberIds', {
                            message: t("userGroup.createModal.messageErrorMember", { "user-name": userErrorsStr })
                        })
                    }
                }
                break;
            }
            default:
                break;
        }
    }, [errCreateGroup, createUserGroupForm, t])


    useEffect(() => {
        if (isSuccessCreate) {
            toast.push(
                <Notification
                    // title={t("common.addSuccess")}
                    type={'success'}
                >
                    {t("userGroup.createModal.messageSuccess")}
                </Notification>
            );
            setIsOpenModal(false);
        }
    }, [isSuccessCreate]);

    const submitForm: SubmitHandler<CreateUserGroupFormState> = async (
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


    const userLeaderListOptions = useMemo(
        () =>
            (usersData || [])
                .filter(user => (
                    user.roles.some(role => [RoleCodes.Supervisor, RoleCodes.SV].includes(role.code)) &&
                    user.roles.every(role => ![RoleCodes.QA, RoleCodes.Head, RoleCodes.Admin, RoleCodes.SUPER_ADMIN].includes(role.code))  // Role QA/Head/Admin ko được thuộc nhóm nào
                ))
                .map((user) => {
                    const { firstName, lastName, email } = user;
                    const fullName = getFullname(firstName, lastName, email);
                    return {
                        label: fullName,
                        value: user.id,
                    };
                }),
        [usersData],
    );

    const userMemberListOptions = useMemo(
        () =>
            (usersData || [])
                .filter(user => (
                    user.roles.some(role => [RoleCodes.Agent, RoleCodes.CM].includes(role.code)) &&
                    user.roles.every(role => ![RoleCodes.QA, RoleCodes.Head, RoleCodes.Admin, RoleCodes.SUPER_ADMIN].includes(role.code))  // Role QA/Head/Admin ko được thuộc nhóm nào
                ))
                .map((user) => {
                    const { firstName, lastName, email } = user;
                    const fullName = getFullname(firstName, lastName, email);
                    return {
                        label: fullName,
                        value: user.id,
                    };
                }),
        [usersData],
    );

    const statusOptions = [
        {
            label: t("userGroup.statusCode.active"),
            value: USER_GROUP_STATUS.ACTIVE
        },
        {
            label: t("userGroup.statusCode.inactive"),
            value: USER_GROUP_STATUS.INACTIVE
        },
    ]


    return {
        createUserGroupForm,
        userLeaderListOptions,
        userMemberListOptions,
        statusOptions,
        isLoading,
        submitForm,
        isOpenModal,
        setIsOpenModal,
        onOpenChange,
    };
};
