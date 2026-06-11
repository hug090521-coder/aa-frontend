import { Button } from "@/components/shadcn/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { useState, type FC, } from "react";

import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";
import type { SummaryTemplate } from "../types";
import { useSummaryTemplate } from "../lib/useSummaryTemplate";



type SetDefaultSummaryTemplateModalProps = {
    isOpened: boolean;
    onOpen: (value: boolean) => void;
    summaryTemplateSelected: SummaryTemplate | null;
}

export const SetDefaultSummaryTemplateModal: FC<SetDefaultSummaryTemplateModalProps> = (props) => {
    const { t } = useTranslation();
    const {
        isOpened,
        onOpen,
        summaryTemplateSelected,
    } = props;

    const [isLoading, setIsLoading] = useState(false);

    const {
        mutateAsyncSetDefault,
    } = useSummaryTemplate();

    const handleActive = async (id: string) => {
        setIsLoading(true);
        try {
            await mutateAsyncSetDefault({
                id,
                isDefault: !summaryTemplateSelected?.isDefault
            })
        } catch (error) {
            errorHandler(error);
        } finally {
            setIsLoading(false);
            toast.push(
                <Notification
                    // title={t("knowledgeBase.deleteTopicModal.titleSuccess")}
                    type={'success'}
                >
                    {t("knowledgeBase.deleteTopicModal.success")}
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
                        Mẫu tóm tắt mặc định
                    </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-black font-body " >
                    Bạn có chắc chắn muốn
                    {summaryTemplateSelected.isDefault ? " Tắt" : " Bật"}
                    {' '} mặc định cho mẫu tóm tắt này không?
                </p>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant={'outline'} type="reset">
                            {t("knowledgeBase.deleteTopicModal.btnCancel")}
                        </Button>
                    </DialogClose>
                    <Button variant={'primary'}
                        disabled={isLoading}
                        onClick={() => handleActive(summaryTemplateSelected.id)}
                    >
                        {isLoading && <Loader2 className="animate-spin" />}
                        {summaryTemplateSelected.isDefault
                            ? "Tắt"
                            : "Bật"}
                    </Button>
                </DialogFooter>

            </DialogContent >
        </Dialog >
    );
};