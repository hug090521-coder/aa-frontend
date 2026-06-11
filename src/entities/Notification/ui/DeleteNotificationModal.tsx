import { Button } from "@/components/shadcn/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { type FC, } from "react";
import type { Notification as NotificationType, } from "../types";
import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import { useDeleteNotificationService } from "../service/deleteNotificationService";
import useTranslation from "@/utils/hooks/useTranslation";



type DeleteNotificationModalProps = {
    open: boolean;
    onOpenChange: (value: boolean) => void;
    notificationSelected: NotificationType | null;
}

export const DeleteNotificationModal: FC<DeleteNotificationModalProps> = (props) => {
    const { t } = useTranslation();
    const {
        open,
        onOpenChange,
        notificationSelected,
    } = props;

    const {
        mutateAsync,
        isPending
    } = useDeleteNotificationService();

    const handleDelete = async (alias: string) => {
        try {
            await mutateAsync(alias)
        } catch (error) {
            errorHandler(error);
        } finally {
            toast.push(
                <Notification
                    // title={t("common.deleteSuccess")}
                    type={'success'}
                >
                    {t("deleteNotificationModal.deleteSuccess")}
                </Notification>
            )
            onOpenChange(false);
        }
    }

    if (!notificationSelected) {
        return <></>
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {t("deleteNotificationModal.title")}
                    </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-black font-body " dangerouslySetInnerHTML={{__html: t("deleteNotificationModal.confirm",{
                        title:notificationSelected.title
                    })}}/>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant={'outline'} type="reset">
                            {t("deleteNotificationModal.btnCancel")}
                        </Button>
                    </DialogClose>
                    <Button variant={'destructive'}
                        disabled={isPending}
                        onClick={() => handleDelete(notificationSelected.id)}
                    >
                        {isPending && <Loader2 className="animate-spin" />}
                        {t("deleteNotificationModal.btnDelete")}
                    </Button>
                </DialogFooter>

            </DialogContent >
        </Dialog >
    );
};