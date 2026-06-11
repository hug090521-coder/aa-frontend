import { Button } from "@/components/shadcn/button";
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/shadcn/sheet";
import { Notification, toast } from "@/components/ui";
import { errorHandler } from "@/helpers/errorHandler";
import useTranslation from "@/utils/hooks/useTranslation";
import { useEffect, type FC } from "react";
import { Loader2 } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/shadcn/form";
import { type SubmitHandler } from "react-hook-form";
import { useCreateAIChecklist } from "../lib/useCreateAIChecklist";
import { Input } from "@/components/shadcn/input";
import { ComboboxWithoutSearch } from "@/components/shared/ComboboxWithoutSearch";
import { InputIcon } from "@/components/shadcn/input-icon";
import { IconEnter } from "./components/IconEnter";
import { KeywordBadge } from "./components/KeywordBadge";
import { type AIChecklist, AIChecklistMethod, type EditAIChecklistFormState } from "../types";
import { useEditAIChecklist } from "../lib/useEditAIChecklist";

type Props = {
    open: boolean;
    onOpenChange: (value: boolean) => void;
    aiChecklistSelected: AIChecklist | null;
};

export const EditAIChecklistModal: FC<Props> = ({
    open,
    onOpenChange,
    aiChecklistSelected,
}) => {
    const { t } = useTranslation();

    const {
        typeOptions,
        methodOptions,
        directionOptions,
    } = useCreateAIChecklist();

    const {
        editAIChecklistForm,
        isLoading,
        keywordTyping,
        setKeywordTyping,
        handleAddKeyword,
        handleRemoveKeyword,
        keywords,
        setKeywords,
        mutateAsync,
    } = useEditAIChecklist();


    const submitForm: SubmitHandler<EditAIChecklistFormState> = async (
        values
    ) => {
        try {
            mutateAsync(values)
                .then(() => {
                    toast.push(
                        <Notification
                            // title={t("success")}
                            type={'success'}
                        >
                            {t("aiChecklist.editModal.messageSuccess")}
                        </Notification>
                    )
                    handleOnOpenChange(false);
                });
        } catch (error) {
            errorHandler(error);
        }
    };

    const handleOnOpenChange = (val: boolean) => {
        editAIChecklistForm.reset();
        setKeywordTyping("");
        setKeywords([]);
        onOpenChange(val);
    }

    useEffect(() => {
        if (aiChecklistSelected) {
            editAIChecklistForm.setValue('id', aiChecklistSelected.id);
            editAIChecklistForm.setValue('name', aiChecklistSelected.name);
            editAIChecklistForm.setValue('type', aiChecklistSelected.type);
            editAIChecklistForm.setValue('method', aiChecklistSelected.method);
            editAIChecklistForm.setValue('direction', aiChecklistSelected.direction);
            setKeywords(aiChecklistSelected.keywords);
        }
    }, [aiChecklistSelected, editAIChecklistForm, setKeywords]);

    return (
        <Sheet open={open} onOpenChange={handleOnOpenChange} >
            <SheetContent className="overflow-y-auto ">
                <SheetHeader >
                    <SheetTitle >
                        {t("aiChecklist.editModal.title")}
                    </SheetTitle>
                </SheetHeader>
                <Form {...editAIChecklistForm}>
                    <div
                        className="mt-5 space-y-5"
                    >
                        <FormField
                            control={editAIChecklistForm.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-black">
                                        {t("aiChecklist.createModal.form.name")}
                                        <span className="text-red-600"> *</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={t("aiChecklist.createModal.form.nameInputPlaceholder")}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={editAIChecklistForm.control}
                            name="direction"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-black">
                                        {t("aiChecklist.createModal.form.direction")}
                                    </FormLabel>
                                    <FormControl>
                                        <ComboboxWithoutSearch
                                            options={directionOptions}
                                            selected={field.value}
                                            setSelected={(val) => field.onChange(val)}
                                            placeholder=""
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={editAIChecklistForm.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-black">
                                        {t("aiChecklist.createModal.form.type")}
                                    </FormLabel>
                                    <FormControl>
                                        <ComboboxWithoutSearch
                                            disabled
                                            options={typeOptions}
                                            selected={field.value}
                                            setSelected={(val) => field.onChange(val)}
                                            placeholder="Chọn loại"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={editAIChecklistForm.control}
                            name="method"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-black">
                                        {t("aiChecklist.createModal.form.method")}
                                    </FormLabel>
                                    <FormControl>
                                        <ComboboxWithoutSearch
                                            options={methodOptions}
                                            selected={field.value}
                                            setSelected={(val) => field.onChange(val)}
                                            placeholder="Chọn phương thức"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={editAIChecklistForm.control}
                            name="keywords"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-black">
                                        {t("aiChecklist.createModal.form.keywords")}
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {editAIChecklistForm.getValues("method") === AIChecklistMethod.OR
                                                ? t("aiChecklist.createModal.form.descriptionMethodOR")
                                                : t("aiChecklist.createModal.form.descriptionMethodAND")
                                            }
                                        </p>
                                    </FormLabel>
                                    <FormControl>
                                        <InputIcon
                                            placeholder={t("aiChecklist.createModal.form.keywordInputPlaceholder")}
                                            endIcon={<IconEnter
                                                disabled={!keywordTyping}
                                                onClick={() => handleAddKeyword(true)}
                                            />}
                                            className="pr-16"
                                            onKeyDown={(e) => handleAddKeyword(false, e)}
                                            {...field}
                                            value={keywordTyping}
                                            onChange={(e) => setKeywordTyping(e.target.value)}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="!mt-2 flex flex-wrap gap-2  overflow-y-auto">
                            {keywords.map((keyword, index) => (
                                <KeywordBadge
                                    index={index}
                                    label={keyword}
                                    onRemove={handleRemoveKeyword}
                                />
                            ))}
                        </div>

                        <SheetFooter className="pt-10">
                            <SheetClose asChild>
                                <Button type="reset" variant={'outline'}>
                                    {t("knowledgeBase.createTopicModal.btnClose")}
                                </Button>
                            </SheetClose>
                            <Button type="submit"
                                variant={'primary'}
                                disabled={isLoading}
                                onClick={editAIChecklistForm.handleSubmit(submitForm)}
                            >
                                {isLoading && <Loader2 className="animate-spin w-4 h-4 text-white" />}
                                {t("knowledgeBase.createTopicModal.btnSubmit")}
                            </Button>
                        </SheetFooter>
                    </div>
                </Form>
            </SheetContent>
        </Sheet >
    )
}