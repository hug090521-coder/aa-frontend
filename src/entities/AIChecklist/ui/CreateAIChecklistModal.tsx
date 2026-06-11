import { Button } from "@/components/shadcn/button";
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/shadcn/sheet";
import { Notification, toast } from "@/components/ui";
import { errorHandler } from "@/helpers/errorHandler";
import useTranslation from "@/utils/hooks/useTranslation";
import { type FC } from "react";
import { Loader2 } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/shadcn/form";
import { type SubmitHandler } from "react-hook-form";
import { useCreateAIChecklist } from "../lib/useCreateAIChecklist";
import { Input } from "@/components/shadcn/input";
import { ComboboxWithoutSearch } from "@/components/shared/ComboboxWithoutSearch";
import { InputIcon } from "@/components/shadcn/input-icon";
import { IconEnter } from "./components/IconEnter";
import { KeywordBadge } from "./components/KeywordBadge";
import { AIChecklistMethod, type CreateAIChecklistFormState } from "../types";
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper";
import { PermissionCode } from "@/@types/users";

type Props = {
    children: React.ReactNode;
    isOpened: boolean;
    onClose: (value: boolean) => void;
};

export const CreateAIChecklistModal: FC<Props> = (props) => {
    const { children, isOpened, onClose } = props;
    const { t } = useTranslation();


    const {
        createAIChecklistForm,
        typeOptions,
        methodOptions,
        directionOptions,
        isLoading,
        keywordTyping,
        setKeywordTyping,
        handleAddKeyword,
        handleRemoveKeyword,
        keywords,
        setKeywords,
        mutateAsync,
    } = useCreateAIChecklist();


    const submitForm: SubmitHandler<CreateAIChecklistFormState> = async (
        values
    ) => {
        try {
            await mutateAsync(values);
            toast.push(
                <Notification
                    // title={t("common.addSuccess")}
                    type={'success'}
                >
                    {t("aiChecklist.createModal.messageSuccess")}
                </Notification>
            )
        } catch (error) {
            errorHandler(error);
        } finally {
            handleOnOpenChange(false);
        }
    };

    const handleOnOpenChange = (val: boolean) => {
        createAIChecklistForm.reset();
        setKeywordTyping("");
        setKeywords([]);
        onClose(val);
    }



    return (
        <Sheet open={isOpened} onOpenChange={handleOnOpenChange} >
            <SheetTrigger asChild>{children}</SheetTrigger>
            <SheetContent className="overflow-y-auto ">
                <SheetHeader >
                    <SheetTitle >
                        {t("aiChecklist.createModal.title")}
                    </SheetTitle>
                </SheetHeader>
                <Form {...createAIChecklistForm}>
                    <div
                        className="mt-5 space-y-5"
                    >
                        <FormField
                            control={createAIChecklistForm.control}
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
                            control={createAIChecklistForm.control}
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
                            control={createAIChecklistForm.control}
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
                            control={createAIChecklistForm.control}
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
                            control={createAIChecklistForm.control}
                            name="keywords"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-black">
                                        {t("aiChecklist.createModal.form.keywords")}
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {createAIChecklistForm.getValues("method") === AIChecklistMethod.OR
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
                            <RequiredPermissionsWrapper permissions={PermissionCode.AI_CHECKLIST_CONFIG}>
                                <Button type="submit"
                                    variant={'primary'}
                                    disabled={isLoading}
                                    onClick={createAIChecklistForm.handleSubmit(submitForm)}
                                >
                                    {isLoading && <Loader2 className="animate-spin w-4 h-4 text-white" />}
                                    {t("knowledgeBase.createTopicModal.btnSubmit")}
                                </Button>
                            </RequiredPermissionsWrapper>
                        </SheetFooter>
                    </div>
                </Form>
            </SheetContent>
        </Sheet >
    )
}