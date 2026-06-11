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
} from "@/components/shadcn/dialog";
import { Input } from "@/components/shadcn/input";

import MultipleSelector from "@/components/shadcn/multiple-selector";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { type FC } from "react";
import { useCreateUserGroup } from "../lib/useCreateUserGroup";
import { ComboboxWithoutSearch } from "@/components/shared/ComboboxWithoutSearch";

type Props = {
    children: React.ReactNode;
};

export const CreateUserGroupModal: FC<Props> = (
    { children }
) => {
    const { t } = useTranslation();

    const {
        isLoading,
        isOpenModal,
        createUserGroupForm,
        userLeaderListOptions,
        userMemberListOptions,
        statusOptions,
        onOpenChange,
        submitForm,
        setIsOpenModal,
    } = useCreateUserGroup();

    return (
        <Dialog
            open={isOpenModal}
            onOpenChange={onOpenChange}
        >
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-[650px]">
                <DialogHeader>
                    <DialogTitle>{t("userGroup.createModal.title")}</DialogTitle>
                </DialogHeader>
                <Form {...createUserGroupForm}>
                    <form
                        onSubmit={createUserGroupForm.handleSubmit(submitForm)}
                        className="space-y-4"
                    >
                        <FormField
                            control={createUserGroupForm.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-black">
                                        {t("userGroup.name")}
                                        <span className="text-red-600"> *</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={t("userGroup.createModal.placeholderName")}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex gap-3 w-full">
                            <FormField
                                control={createUserGroupForm.control}
                                name="code"
                                render={({ field }) => (
                                    <FormItem className="w-full">
                                        <FormLabel className="text-black">
                                            {t("userGroup.code")}
                                        </FormLabel>
                                        <FormControl>
                                            <Input placeholder={t("userGroup.createModal.placeholderCode")} {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={createUserGroupForm.control}
                                name="status"
                                render={({ field }) => (
                                    <FormItem className="w-full">
                                        <FormLabel className="text-black">
                                            {t("userGroup.status")}
                                        </FormLabel>
                                        <FormControl>
                                            <ComboboxWithoutSearch
                                                options={statusOptions}
                                                selected={field.value}
                                                setSelected={(val) => field.onChange(val)}
                                                placeholder="Select type..."
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={createUserGroupForm.control}
                            name="leaderIds"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-black">
                                        {t("userGroup.leader")}
                                    </FormLabel>
                                    <MultipleSelector
                                        defaultOptions={userLeaderListOptions}
                                        onChange={(rolesObject) => {
                                            field.onChange(rolesObject.map((role) => role.value));
                                        }}
                                        placeholder={t("userGroup.createModal.placeholderLeader")}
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
                        <FormField
                            control={createUserGroupForm.control}
                            name="memberIds"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-black">
                                        {t("userGroup.member")}
                                    </FormLabel>
                                    <MultipleSelector
                                        defaultOptions={userMemberListOptions}
                                        onChange={(rolesObject) => {
                                            field.onChange(rolesObject.map((role) => role.value));
                                        }}
                                        placeholder={t("userGroup.createModal.placeholderAgent")}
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
                            <Button
                                variant={"outline"}
                                type="reset"
                                onClick={() => setIsOpenModal(false)}
                            >
                                {t("common.cancel")}
                            </Button>
                            <Button type="submit" variant={"primary"} disabled={isLoading}>
                                {isLoading && <Loader2 className=" animate-spin" />}
                                {t("common.save")}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
};
