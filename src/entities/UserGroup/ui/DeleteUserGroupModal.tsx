import { Button } from "@/components/shadcn/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { useEffect, type FC, } from "react";
import { useTranslation } from "react-i18next";

import { Notification, toast } from "@/components/ui";
import { errorHandler } from "@/helpers/errorHandler";
import { type UserGroup } from "../types/user-group";
import { useDeleteUserGroupService } from "../service/deleteUserGroupService";

type Props = {
    open: boolean;
    onOpenChange: () => void;
    userGroupSelected: UserGroup | null;
};

export const DeleteUserGroupModal: FC<Props> = ({
    open,
    onOpenChange,
    userGroupSelected
}) => {
    const { t } = useTranslation();

    const {
        mutateAsync,
        isPending,
        isSuccess,
    } = useDeleteUserGroupService();

    const handleDelete = async (groupId: string) => {
        try {
            await mutateAsync(groupId);
        } catch (error: any) {
            // errorHandler(error);
            return toast.push(
                <Notification
                    // title={t("errors.title")}
                    type={"danger"}
                >
                    {t(`errors.${error?.response.errors[0].code}`)}
                </Notification>)
        } finally {
            onOpenChange();
        }
    };

    useEffect(() => {
        if (isSuccess) {
            toast.push(
                <Notification
                    // title={t("common.deleteSuccess")}
                    type={'success'}
                >
                    {t("userGroup.deleteModal.messageSuccess")}
                </Notification>
            )
        }
    }, [isSuccess]);

    if (!userGroupSelected) {
        return <></>;
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{t("userGroup.deleteModal.title")}</DialogTitle>
                </DialogHeader>
                <p className="text-sm text-black font-body" 
                    dangerouslySetInnerHTML={{__html:t("userGroup.deleteModal.messageConfirm", {
                        group: userGroupSelected.name
                    })}}/>
                <DialogFooter>
                    <Button
                        variant={"outline"}
                        type="reset"
                        onClick={() => onOpenChange()}
                    >
                        {t("common.cancel")}
                    </Button>
                    <Button
                        variant={"destructive"}
                        disabled={isPending}
                        onClick={() => handleDelete(userGroupSelected.id)}
                    >
                        {isPending && <Loader2 className="animate-spin" />}
                        {t("common.delete")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
