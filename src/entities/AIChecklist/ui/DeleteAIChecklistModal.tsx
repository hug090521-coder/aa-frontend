import { Button } from "@/components/shadcn/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { type FC, } from "react";
import type { AIChecklist, } from "../types";
import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";
import { useDeleteAIChecklistService } from "../service/deleteAIChecklistService";



type Props = {
    open: boolean;
    onOpenChange: (value: boolean) => void;
    aiChecklistSelected: AIChecklist | null;
}

export const DeleteAIChecklistModal: FC<Props> = (props) => {
    const { t } = useTranslation();
    const {
        open,
        onOpenChange,
        aiChecklistSelected,
    } = props;

    const {
        mutateAsync,
        isPending
    } = useDeleteAIChecklistService();

    const handleDelete = async (id: string) => {
        try {
            await mutateAsync(id)

            toast.push(
                <Notification
                    // title={t("common.deleteSuccess")}
                    type={'success'}
                >
                    {t("aiChecklist.deleteModal.success")}
                </Notification>
            )
        } catch (error) {
            errorHandler(error);
        } finally {
            onOpenChange(false);
        }
    }

    if (!aiChecklistSelected) {
        return <></>
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {t("aiChecklist.deleteModal.title")}
                    </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-black font-body " dangerouslySetInnerHTML={{__html: t("aiChecklist.deleteModal.confirm", {
                        name: aiChecklistSelected.name
                    })}}/>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant={'outline'} type="reset">
                            {t("aiChecklist.deleteModal.btnCancel")}
                        </Button>
                    </DialogClose>
                    <Button variant={'destructive'}
                        disabled={isPending}
                        onClick={() => handleDelete(aiChecklistSelected.id)}
                    >
                        {isPending && <Loader2 className="animate-spin" />}
                        {t("aiChecklist.deleteModal.btnDelete")}
                    </Button>
                </DialogFooter>
            </DialogContent >
        </Dialog >
    );
};