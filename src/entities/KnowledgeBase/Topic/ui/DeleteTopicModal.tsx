import { Button } from "@/components/shadcn/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { useState, type FC, } from "react";
import type { Topic } from "../types";
import { useDeleteTopic } from "../lib/useDeleteTopic";
import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";



type DeleteTopicModalProps = {
    open: boolean;
    onOpenChange: (value: boolean) => void;
    topicSelected: Topic | null;
}

export const DeleteTopicModal: FC<DeleteTopicModalProps> = (props) => {
    const { t } = useTranslation();
    const {
        open,
        onOpenChange,
        topicSelected,
    } = props;

    const [isLoadingDelete, setIsLoadingDelete] = useState(false);

    const {
        mutateAsync: mutateAsyncDeleteTopic,
    } = useDeleteTopic();

    const handleDeleteTopic = async (topicId: string) => {
        setIsLoadingDelete(true);

        try {
            await mutateAsyncDeleteTopic(topicId)

        } catch (error) {
            errorHandler(error);
        } finally {
            setIsLoadingDelete(false);
            toast.push(
                <Notification
                    // title={t("knowledgeBase.deleteTopicModal.titleSuccess")}
                    type={'success'}
                >
                    {t("knowledgeBase.deleteTopicModal.messSucces")}
                </Notification>
            )
            onOpenChange(false);
        }
    }

    if (!topicSelected) {
        return <></>
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {t("knowledgeBase.deleteTopicModal.title")}
                    </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-black font-body " >
                    {t("knowledgeBase.deleteTopicModal.messConfirm")}: {'\n'}
                    <span className="font-bold w-full" >
                        {topicSelected.title}
                    </span>
                </p>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant={'outline'} type="reset">
                            {t("knowledgeBase.deleteTopicModal.btnCancel")}
                        </Button>
                    </DialogClose>
                    <Button variant={'destructive'}
                        disabled={isLoadingDelete}
                        onClick={() => handleDeleteTopic(topicSelected.id)}
                    >
                        {isLoadingDelete && <Loader2 className="animate-spin" />}
                        {t("knowledgeBase.deleteTopicModal.btnDelete")}
                    </Button>
                </DialogFooter>

            </DialogContent >
        </Dialog >
    );
};