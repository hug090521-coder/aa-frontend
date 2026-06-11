import { Button } from "@/components/shadcn/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState, type FC, } from "react";
import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";
import type { SummaryTemplate } from "../types";
import { useSummaryTemplate } from "../lib/useSummaryTemplate";
import { Label } from "@/components/shadcn/label";
import { Input } from "@/components/shadcn/input";


type DuplicateSummaryTemplateModalProps = {
    isOpened: boolean;
    onOpen: (value: boolean) => void;
    summaryTemplateSelected: SummaryTemplate | null;
}

export const DuplicateSummaryTemplateModal: FC<DuplicateSummaryTemplateModalProps> = (props) => {
    const { t } = useTranslation();
    const {
        isOpened,
        onOpen,
        summaryTemplateSelected,
    } = props;

    const [name, setName] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [validateErrorName, setValidateErrorName] = useState<{ isError: boolean, message: string }>({
        isError: false, message: ''
    });
    const nameInputRef = useRef<HTMLInputElement>(null);

    const {
        mutateAsyncDuplicate,
    } = useSummaryTemplate();

    const onChangeName = (val: string) => {
        setName(val);
        if (val?.trim()) {
            setValidateErrorName({ isError: false, message: '' });
        } else {
            setValidateErrorName({ isError: true, message: t("summaryTemplate.createModal.form.nameRequired") });
        }
    }

    const handleOnOpenChange = (val: boolean) => {
        onOpen(val);
        clearState();
    }

    const clearState = () => {
        setName('');
        setValidateErrorName({ isError: false, message: '' });
    }

    const handleDuplicate = async (id: string) => {
        if (!name.trim()) return;
        setIsLoading(true);
        try {
            mutateAsyncDuplicate({
                id,
                name: name.trim(),
            })
                .then(() => {
                    toast.push(
                        <Notification
                            // title={t("common.addSuccess")}
                            type={'success'}
                        >
                            {t("summaryTemplate.duplicateModal.success")}
                        </Notification>
                    );
                    onOpen(false);
                    clearState();
                })
                .catch((error) => {
                    const errorCode = (error as any)?.response?.errors?.[0]?.code;
                    if (errorCode) {
                        setValidateErrorName({ isError: true, message: t(`summaryTemplate.createModal.form.errors.${errorCode}`) });
                        nameInputRef?.current?.focus();
                        return;
                    }
                    errorHandler(error);
                })
                .finally(() => {
                    setIsLoading(false);
                });
        } catch (error) {
            errorHandler(error);
        } finally {
            // setIsLoading(false);
            // toast.push(
            //     <Notification
            //         title={t("success")}
            //         type={'success'}
            //     >
            //         {t("summaryTemplate.duplicateModal.success")}
            //     </Notification>
            // )
            // onOpen(false);
        }
    }

    useEffect(() => {
        if (summaryTemplateSelected) {
            setName(`${summaryTemplateSelected?.name} (Copy)`);
        }
    }, [summaryTemplateSelected])

    if (!summaryTemplateSelected) {
        return <></>
    }

    return (
        <Dialog open={isOpened} onOpenChange={handleOnOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {t("summaryTemplate.duplicateModal.title")}
                    </DialogTitle>
                </DialogHeader>
                <div className="grid w-full mt-8 items-center gap-2">
                    <Label htmlFor="name"
                        className="text-black font-semibold"
                    >
                        {t("summaryTemplate.createModal.form.name")}
                        <span className="text-red-500"> *</span>
                    </Label>
                    <Input type="text"
                        id="name"
                        placeholder={t("summaryTemplate.createModal.form.namePlaceholder")}
                        value={name}
                        onChange={(e) => onChangeName(e.target.value)}
                        ref={nameInputRef}
                    />
                    {validateErrorName.isError &&
                        <span className="text-red-500 text-xs">
                            {validateErrorName.message}
                            {/* {t("summaryTemplate.createModal.form.nameRequired")} */}
                        </span>
                    }
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant={'outline'} type="reset">
                            {t("common.cancel")}
                        </Button>
                    </DialogClose>
                    <Button variant={'primary'}
                        disabled={isLoading}
                        onClick={() => handleDuplicate(summaryTemplateSelected.id)}
                    >
                        {isLoading && <Loader2 className="animate-spin" />}
                        {t("summaryTemplate.duplicateModal.submit")}
                    </Button>
                </DialogFooter>
            </DialogContent >
        </Dialog >
    );
};