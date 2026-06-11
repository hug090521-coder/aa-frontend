import { Button } from "@/components/shadcn/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { useState, type FC, } from "react";

import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";
import type { SummaryTemplate } from "../types";
import { useSummaryTemplate } from "../lib/useSummaryTemplate";



type ActiveSummaryTemplateModalProps = {
    isOpened: boolean;
    onOpen: (value: boolean) => void;
    summaryTemplateSelected: SummaryTemplate | null;
}

export const ActiveSummaryTemplateModal: FC<ActiveSummaryTemplateModalProps> = (props) => {
    const { t } = useTranslation();
    const {
        isOpened,
        onOpen,
        summaryTemplateSelected,
    } = props;

    const [isLoading, setIsLoading] = useState(false);

    const {
        mutateAsyncUpdateActive,
    } = useSummaryTemplate();

    const handleActive = async (id: string) => {
        setIsLoading(true);
        try {
            await mutateAsyncUpdateActive({
                id,
                active: !summaryTemplateSelected?.active
            })
        } catch (error) {
            errorHandler(error);
        } finally {
            setIsLoading(false);
            toast.push(
                <Notification
                    // title={t("success")}
                    type={'success'}
                >
                    {summaryTemplateSelected?.active ? t("summaryTemplate.activeModal.deactivatedSuccess") :t("summaryTemplate.activeModal.activatedSuccess")}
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
                        {
                            summaryTemplateSelected.active 
                            ? t("summaryTemplate.activeModal.deactiveTitle")
                            : t("summaryTemplate.activeModal.activeTitle")
                        }
                    </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-black font-body " >
                    {summaryTemplateSelected.active
                        ? t("summaryTemplate.activeModal.confirmDeactivate")
                        : t("summaryTemplate.activeModal.confirmActivate")}
                </p>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant={'outline'} type="reset">
                            {t("common.cancel")}
                        </Button>
                    </DialogClose>
                    <Button variant={'primary'}
                        disabled={isLoading}
                        onClick={() => handleActive(summaryTemplateSelected.id)}
                    >
                        {isLoading && <Loader2 className="animate-spin" />}
                        {summaryTemplateSelected.active
                            ? t("summaryTemplate.activeModal.deactivate")
                            : t("summaryTemplate.activeModal.activate")}
                    </Button>
                </DialogFooter>

            </DialogContent >
        </Dialog >
    );
};