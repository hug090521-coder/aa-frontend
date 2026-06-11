import { Button } from "@/components/shadcn/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { type FC, } from "react";

import useTranslation from "@/utils/hooks/useTranslation";
import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import { useSummaryContentAccordion } from "@/entities/CallHistoryDetail/lib/useSummaryContentAccordion";



type Props = {
    open: boolean;
    onOpenChange: (value: boolean) => void;
    summaryId: string,
    newSummary: string
    onSuccess: () => void;
}

export const ConfirmEditSummaryModal: FC<Props> = (props) => {
    const { t } = useTranslation();
    const {
        open,
        onOpenChange,
        summaryId,
        newSummary,
        onSuccess,
    } = props;


    const {
        mutateAsyncEditCallSummary,
        isLoadingEditCallSummary,
    } = useSummaryContentAccordion();


    const handleConfirmEditSummary = async () => {
        try {
            await mutateAsyncEditCallSummary({
                summaryId,
                newSummary
            })
            toast.push(
                <Notification
                    // title={t('common.updateSuccess')}
                    type={'success'}
                >
                    {t('callHistoryDetail.callSummary.editSuccess')}
                </Notification>
            )
            onSuccess();
        } catch (error) {
            errorHandler(error);
        } finally {
            onOpenChange(false);
        }
    }


    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {t('summaryTemplate.editModal.confirmEdit')}
                    </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-black font-body " >
                    {t('summaryTemplate.editModal.description')}
                </p>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant={'outline'} type="reset">
                            {t('common.cancel')}
                        </Button>
                    </DialogClose>
                    <Button variant={'primary'}
                        disabled={isLoadingEditCallSummary}
                        onClick={() => handleConfirmEditSummary()}
                    >
                        {isLoadingEditCallSummary && <Loader2 className="animate-spin" />}
                        {t('callHistoryDetail.callSummary.btnEdit')}
                    </Button>
                </DialogFooter>

            </DialogContent >
        </Dialog >
    );
};