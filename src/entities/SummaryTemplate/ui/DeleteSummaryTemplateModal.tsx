import { Button } from "@/components/shadcn/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { useState, type FC, } from "react";

import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";
import type { SummaryTemplate } from "../types";
import { useSummaryTemplate } from "../lib/useSummaryTemplate";



type DeleteSummaryTemplateModalProps = {
    isOpened: boolean;
    onOpen: (value: boolean) => void;
    summaryTemplateSelected: SummaryTemplate | null;
}

export const DeleteSummaryTemplateModal: FC<DeleteSummaryTemplateModalProps> = (props) => {
    const { t } = useTranslation();
    const {
        isOpened,
        onOpen,
        summaryTemplateSelected,
    } = props;

    const [isLoadingDelete, setIsLoadingDelete] = useState(false);

    const {
        mutateAsyncDelete,
    } = useSummaryTemplate();

    const handleDelete = async (id: string) => {
        setIsLoadingDelete(true);
        try {
            await mutateAsyncDelete(id)
        } catch (error) {
            errorHandler(error);
        } finally {
            setIsLoadingDelete(false);
            toast.push(
                <Notification
                    // title={t("success")}
                    type={'success'}
                >
                    {t("summaryTemplate.deleteModal.success")}
                </Notification>
            )
            onOpen(false);
        }
    }

    if (!summaryTemplateSelected) {
        return <></>
    }

    return (
        <Dialog open={isOpened} onOpenChange={onOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {t("summaryTemplate.deleteModal.title")}
                    </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-black font-body " dangerouslySetInnerHTML={{__html: t("summaryTemplate.deleteModal.confirm", {
                        name: summaryTemplateSelected.name
                })}}/>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant={'outline'} type="reset">
                            {t("common.cancel")}
                        </Button>
                    </DialogClose>
                    <Button
                        variant={'destructive'}
                        disabled={isLoadingDelete}
                        onClick={() => handleDelete(summaryTemplateSelected.id)}
                    >
                        {isLoadingDelete && <Loader2 className="animate-spin" />}
                        {t("common.delete")}
                    </Button>
                </DialogFooter>
            </DialogContent >
        </Dialog >
    );
};