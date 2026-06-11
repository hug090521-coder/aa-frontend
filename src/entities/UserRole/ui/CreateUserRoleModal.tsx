import { useCreateUserRoleModal } from "../lib/useCreateUserRoleModal";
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
    DialogTrigger,
} from "@/components/shadcn/dialog"
import { Input } from "@/components/shadcn/input"
import MultipleSelector from "@/components/shadcn/multiple-selector";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { type FC } from "react";

type CreateUserRoleModalProps = {
    children: React.ReactNode;
};

export const CreateUserRoleModal: FC<CreateUserRoleModalProps> = (
    { children }
) => {
    const { t } = useTranslation();
    const {
        isOpendCreateUserRoleModal,
        setIsOpendCreateUserRoleModal,
        onOpenCreateUserRoleModalChange,
        permissionOptions,
        isLoading,
        createUserRoleForm,
        submitForm,
    } = useCreateUserRoleModal();

    return (
        <Dialog open={isOpendCreateUserRoleModal} onOpenChange={onOpenCreateUserRoleModalChange}>
            <DialogTrigger asChild >
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{t('user.roleManagement.addRole')}</DialogTitle>
                </DialogHeader>
                <Form {...createUserRoleForm}>
                    <form onSubmit={createUserRoleForm.handleSubmit(submitForm)} className="space-y-4">
                        <FormField
                            control={createUserRoleForm.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t('user.roleManagement.roleName')}
                                        <span className="text-red-600"> *</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input placeholder={t('user.roleManagement.roleName')} {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={createUserRoleForm.control}
                            name="permissions"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        {t("user.roleManagement.permission")}
                                        <span className="text-red-600"> *</span>
                                    </FormLabel>
                                    <MultipleSelector
                                        defaultOptions={permissionOptions}
                                        onChange={(permissionsObject => {
                                            field.onChange(permissionsObject.map((perms => perms.value)))
                                        })}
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
                                onClick={() => setIsOpendCreateUserRoleModal(false)}
                            >
                                {t("common.cancel")}
                            </Button>
                            <Button type="submit" variant={'primary'} disabled={isLoading}>
                                {isLoading && <Loader2 className=" animate-spin" />}
                                {t("common.save")}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent >
        </Dialog >
    );
};