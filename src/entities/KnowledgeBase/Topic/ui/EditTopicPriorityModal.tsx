import { Button } from "@/components/shadcn/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { type FC, } from "react";

import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";
import { useUpdateTopicPriorityService } from "../service/editTopicService";
import { type Table } from "@tanstack/react-table";
import { type Topic } from "../types";


type Props = {
    table: Table<Topic>;
    open: boolean;
    onOpenChange: (value: boolean) => void;
    priority: string;
    topicIdSelecteds: string[];
}

export const EditTopicPriorityModal: FC<Props> = (props) => {
    const { t } = useTranslation();
    const {
        table,
        open,
        onOpenChange,
        priority,
        topicIdSelecteds,
    } = props;

    const {
        mutateAsync,
        isPending,
    } = useUpdateTopicPriorityService();

    const handleActive = async () => {
        try {
            await mutateAsync({
                ids: topicIdSelecteds,
                priority: Number(priority)
            })
        } catch (error) {
            errorHandler(error);
        } finally {
            toast.push(
                <Notification
                    // title={t("knowledgeBase.deleteTopicModal.titleSuccess")}
                    type={'success'}
                >
                    {t("knowledgeBase.updatePriorityModal.success")}
                </Notification>
            )
            table.resetRowSelection(false);
            onOpenChange(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {t('knowledgeBase.updatePriorityModal.title')}
                    </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-black font-body " >
                    {t('knowledgeBase.updatePriorityModal.messConfirm', { priority: t(`knowledgeBase.topicTable.optionPriorities.${priority}`), total: topicIdSelecteds.length })}
                </p>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant={'outline'} type="reset">
                            {t('knowledgeBase.updatePriorityModal.btnCancel')}
                        </Button>
                    </DialogClose>
                    <Button variant={'primary'}
                        disabled={isPending}
                        onClick={handleActive}
                    >
                        {isPending && <Loader2 className="animate-spin w-4 h-4 text-white" />}
                        {t('knowledgeBase.updatePriorityModal.btnConfirm')}
                    </Button>
                </DialogFooter>
            </DialogContent >
        </Dialog >
    );
};