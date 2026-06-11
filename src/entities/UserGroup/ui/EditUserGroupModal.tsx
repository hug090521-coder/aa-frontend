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
} from "@/components/shadcn/dialog";
import { Input } from "@/components/shadcn/input";

import MultipleSelector, { type Option } from "@/components/shadcn/multiple-selector";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useEffect, useState, type FC } from "react";
import { useCreateUserGroup } from "../lib/useCreateUserGroup";
import { ComboboxWithoutSearch } from "@/components/shared/ComboboxWithoutSearch";
import { ROLE_ON_GROUP, type UserGroup } from "../types/user-group";
import { useEditUserGroup } from "../lib/useEditUserGroup";

type Props = {
    open: boolean;
    onOpenChange: () => void;
    userGroupSelected: UserGroup | null;
};

export const EditUserGroupModal: FC<Props> = (
    { open, onOpenChange, userGroupSelected }
) => {
    const { t } = useTranslation();

    const [leaderSelected, setLeaderSelected] = useState<Option[]>([]);
    const [memberSelected, setMemberSelected] = useState<Option[]>([]);

    const {
        isLoading,
        editUserGroupForm,
        submitForm,
        isSuccess,
    } = useEditUserGroup();

    const {
        userLeaderListOptions,
        userMemberListOptions,
        statusOptions,
    } = useCreateUserGroup();


    const onOpenChangeManual = () => {
        editUserGroupForm.reset();
        onOpenChange();
    }

    useEffect(() => {
        if (isSuccess) {
            onOpenChangeManual();
        }
    }, [isSuccess])

    useEffect(() => {
        if (userGroupSelected) {
            editUserGroupForm.setValue('groupId', userGroupSelected.id);
            editUserGroupForm.setValue('name', userGroupSelected.name);
            editUserGroupForm.setValue('code', userGroupSelected.code);
            editUserGroupForm.setValue('status', userGroupSelected.status);

            const memberIds = userGroupSelected.userOnGroup
                .filter(userOnGroup => userOnGroup.role === ROLE_ON_GROUP.MEMBER)
                .map(userOnGroup => userOnGroup.user.id);
            const leaderIds = userGroupSelected.userOnGroup
                .filter(userOnGroup => userOnGroup.role === ROLE_ON_GROUP.LEADER)
                .map(userOnGroup => userOnGroup.user.id);

            editUserGroupForm.setValue('leaderIds', leaderIds);
            editUserGroupForm.setValue('memberIds', memberIds);

            setLeaderSelected(userLeaderListOptions.filter(leader => leaderIds.includes(leader.value)))
            setMemberSelected(userMemberListOptions.filter(member => memberIds.includes(member.value)))
        }
    }, [userGroupSelected])

    return (
        <Dialog
            open={open}
            onOpenChange={onOpenChangeManual}
        >
            <DialogContent className="max-w-[650px]">
                <DialogHeader>
                    <DialogTitle>{t("userGroup.editModal.title")}</DialogTitle>
                </DialogHeader>
                <Form {...editUserGroupForm}>
                    <form
                        onSubmit={editUserGroupForm.handleSubmit(submitForm)}
                        className="space-y-4"
                    >
                        <FormField
                            control={editUserGroupForm.control}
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
                                control={editUserGroupForm.control}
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
                                control={editUserGroupForm.control}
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
                            control={editUserGroupForm.control}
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
                                        value={leaderSelected}
                                    />
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={editUserGroupForm.control}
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
                                        value={memberSelected}
                                    />
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="!mt-10 flex justify-end gap-2">
                            <Button
                                variant={"outline"}
                                type="reset"
                                onClick={() => onOpenChange()}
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
