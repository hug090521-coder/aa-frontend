

import { Button } from "@/components/shadcn/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/shadcn/dialog";
import { useTranslation } from "react-i18next";
import { useState, type FC } from "react";
import { Label } from "@/components/shadcn/label";
import { Textarea } from "@/components/shadcn/textarea";

type ModalCreateAskGenAIProps = {
    open: boolean;
    onOpenChange: (val: boolean) => void
    onSubmit: (message: string, onReset: () => void) => void
}

export const ModalCreateAskGenAI: FC<ModalCreateAskGenAIProps> = ({
    open, onOpenChange, onSubmit
}) => {
    const { t } = useTranslation();

    const [message, setMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = (newMessage: string) => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        onSubmit(newMessage, () => {
            setMessage("");
            setIsSubmitting(false);
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={onOpenChange}
        >
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {t("cmWorking.genAI.title")}
                    </DialogTitle>
                </DialogHeader>
                <div className="grid w-full mt-2 items-center gap-1.5">
                    <Label htmlFor="message"
                        className="text-black"
                    >
                        {t("cmWorking.genAI.messageLabel")}
                    </Label>
                    <Textarea 
                        id="message"
                        placeholder={t("cmWorking.genAI.messageLabel")}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={5}
                    />
                </div>
                <div className="!mt-6 flex justify-end gap-2">
                    <Button
                        variant={"outline"}
                        type="reset"
                        onClick={() => onOpenChange(false)}
                        disabled={isSubmitting}
                    >
                        {t("common.cancel")}
                    </Button>
                    <Button type="submit"
                        variant={"default"}
                        disabled={!message || isSubmitting}
                        onClick={() => handleSubmit(message)}
                    >
                        {t("common.send")}
                    </Button>
                </div>

            </DialogContent>
        </Dialog>
    );
};
