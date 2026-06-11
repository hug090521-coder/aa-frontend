import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/shadcn/form";
import { Button } from "@/components/shadcn/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/shadcn/dialog"
import { Input } from "@/components/shadcn/input"

import MultipleSelector from "@/components/shadcn/multiple-selector";
import { useEffect, useState, type Dispatch, type FC, type SetStateAction } from "react";
import { Loader2 } from "lucide-react";
import { useEditUserRoleModal } from "../lib/useEditUserRoleModal";
import { useTranslation } from "react-i18next";
import { type PermissionCode, type Role } from "@/@types/users";
import { type SubmitHandler, } from "react-hook-form";
import { type EditRoleFormState } from "../service/editUserRoleService";
import { errorHandler } from "@/helpers/errorHandler";


type EditUserRoleModalProps = {
    isOpend: boolean,
    setClose: Dispatch<SetStateAction<boolean>>,
    roleData: Role | null;
}

export const EditUserRoleModal: FC<EditUserRoleModalProps> = (props) => {
    const { t } = useTranslation();
    const {
        isOpend,
        setClose,
        roleData,
    } = props;

    const {
        permissionOptions,
        editUserRoleForm,
        mutateAsyncEdit,
        isPendingEdit,
    } = useEditUserRoleModal();

    const [permissionsSeleted, setPermissionsSeleted] = useState<{ label: string, value: string }[]>([]);

    const submitFormEdit: SubmitHandler<EditRoleFormState> = async (
        values,
    ) => {
        try {
            await mutateAsyncEdit(values);
        } catch (error) {
            errorHandler(error);
        } finally {
            setClose(false);
        }
    };

    const onOpenChange = (isOpend: boolean) => {
        editUserRoleForm.reset();
        setClose(isOpend);
    }

    useEffect(() => {
        if (roleData) {
            editUserRoleForm.setValue("id", roleData.id);
            editUserRoleForm.setValue("name", roleData.name);
            editUserRoleForm.setValue("permissions", roleData.permissions as [string]);

            setPermissionsSeleted(permissionOptions.filter(perm => (roleData?.permissions || []).includes(perm.value as PermissionCode)))
        }
    }, [roleData])

    return (
        <Dialog open={isOpend} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{t('user.roleManagement.updateRoleTitle')}</DialogTitle>
                </DialogHeader>
                <Form {...editUserRoleForm}>
                    <form onSubmit={editUserRoleForm.handleSubmit(submitFormEdit)} className="space-y-4">
                        <FormField
                            control={editUserRoleForm.control}
                            name="name"
                            disabled={true}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t('user.roleManagement.roleName')}
                                    </FormLabel>
                                    <FormControl>
                                        <Input placeholder="name" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={editUserRoleForm.control}
                            name="permissions"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t("user.roleManagement.permission")}
                                        <span className="text-red-600"> *</span>
                                    </FormLabel>
                                    <MultipleSelector
                                        defaultOptions={permissionOptions}
                                        onChange={(permObj => {
                                            field.onChange(permObj.map((perm => perm.value)))
                                        })}
                                        value={permissionsSeleted}
                                        placeholder={t("user.roleManagement.selectPermission")}
                                        emptyIndicator={
                                            <p className="text-center text-sm leading-10 text-gray-600 dark:text-gray-400">
                                                {t("common.notFound")}
                                            </p>
                                        }
                                    />
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="!mt-10 flex justify-end gap-2">
                            <Button variant={'outline'} type="reset"
                                onClick={() => setClose(false)}
                            >
                                {t("common.cancel")}
                            </Button>
                            <Button type="submit" variant={'primary'} disabled={isPendingEdit}>
                                {isPendingEdit && <Loader2 className="animate-spin" />}
                                {t("common.save")}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent >
        </Dialog >
    );
};