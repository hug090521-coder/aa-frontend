import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/shadcn/sheet";
import useTranslation from "@/utils/hooks/useTranslation";
import { useEffect, useRef, useState, type FC } from "react";
import { Textarea } from "@/components/shadcn/textarea";
import { fetchExtractKeywordsFromContent } from "../service/topicService";
import { Loader2 } from "lucide-react";
import type { EditTopicFormState, Topic } from "../types";
import { errorHandler } from "@/helpers/errorHandler";
import type { EditKeywordsState } from "../../Keyword/types";
import type { EditKnowledgeState } from "../../Knowledge/types";
import { Notification, toast } from "@/components/ui";
import { useEditTopic } from "../lib/useEditTopic";
import { useEditKnowledge } from "../../Knowledge/lib/useEditKnowledge";
import { useEditKeywords } from "../../Keyword/lib/useEditKeywords";
import { FiUpload } from "react-icons/fi";
import { ComboboxWithoutSearch } from "@/components/shared/ComboboxWithoutSearch";
import { PermissionCode } from "@/@types/users";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/shadcn/dialog";


type EditTopicModalProps = {
    isOpened: boolean;
    onClose: (value: boolean) => void;
    topicData: Topic | null;
};

const optionsPriority = [
    { label: "common.priority.high", value: "3" },
    { label: "common.priority.medium", value: "2" },
    { label: "common.priority.low", value: "1" },
]
const optionsTag = [
    { label: "common.tag.accident", value: "accident" },
    { label: "common.tag.payment", value: "payment" },
    { label: "common.tag.stop", value: "stop" },
    { label: "common.tag.open", value: "open" },
]

export const EditTopicModal: FC<EditTopicModalProps> = ({ isOpened, onClose, topicData }) => {
    const { t } = useTranslation();
    const { hasPermission } = usePermissions();
    const isEditPriorityPermission = hasPermission(PermissionCode.EDIT_KNOWLEDGE_PRIORITY)

    // schema form
    const [topicId, setTopicId] = useState<string>();
    const [title, setTitle] = useState<string>();
    const [prioritySelected, setPrioritySelected] = useState<string>('');
    const [tagSelected, setTagSelected] = useState('');
    const [contentForExtract, setContentForExtract] = useState<string>();
    const [uploadType, setUploadType] = useState<"manual" | "upload" | "link">("manual");

    const initialContent = useRef("");

    const [listKeywordAuto, setListKeywordAuto] = useState<string[]>([])

    useEffect(() => {
        if (topicData) {
            setTopicId(topicData?.id || '')
            setTitle(topicData?.title || '')
            setTagSelected(topicData?.tag || '')
            setPrioritySelected(topicData?.priority?.toString() || '')
            setListKeywordAuto(topicData.keywords?.map(kw => kw.text) || [])
            setContentForExtract(topicData?.knowledgeBases?.[0]?.content || '')
            initialContent.current = topicData?.knowledgeBases?.[0]?.content.toString() || '';
        }
    }, [topicData])

    const handleRemoveKeywordAuto = (index: number) => {
        setListKeywordAuto(prev => {
            const listKwCopy = [...prev];
            listKwCopy.splice(index, 1);
            return listKwCopy;
        })
    }
    const [valueKeywordManual, setValueKeywordManual] = useState<string>()
    const handleAddNewKeyword = (text: string) => {
        if (!text) return
        setListKeywordAuto(prev => [...new Set([...prev, text])])
        setValueKeywordManual('');
    }

    const [isLoadingSubmit, setIsLoadingSubmit] = useState(false);
    const [isLoadingExtractKeyword, setIsLoadingExtractKeyword] = useState<boolean>(false);

    const handleExtractKeyword = async () => {
        if (contentForExtract?.trim() === initialContent.current?.trim()) {
            return;
        }
        setIsLoadingExtractKeyword(true);
        fetchExtractKeywordsFromContent(title || '', contentForExtract || '')
            .then(res => setListKeywordAuto(prev => [...new Set([...prev, ...res])]))
            .catch()
            .finally(() => setIsLoadingExtractKeyword(false));
    }

    const {
        mutateAsync: mutateAsyncEditTopic,
        // isPending: isPendingCreateTopic,
        // isSuccess: isSuccessCreateTopic
    } = useEditTopic();
    const {
        mutateAsync: mutateAsyncEditKeywords,
        // isPending: isPendingCreateKeywords,
        // isSuccess: isSuccessCreateKeywords
    } = useEditKeywords();
    const {
        mutateAsync: mutateAsyncEditKnowledge,
        // isPending: isPendingCreateKnowledge,
        // isSuccess: isSuccessCreateKnowledge
    } = useEditKnowledge();


    const isCanSubmit = !(title && prioritySelected && contentForExtract)
    // const isLoadingSubmit = (isPendingCreateTopic && isPendingCreateKeywords && isPendingCreateKnowledge)


    const submitForm = async () => {
        setIsLoadingSubmit(true);
        try {
            if (topicId) {
                const editTopicState: EditTopicFormState = {
                    id: topicId,
                    title: title || '',
                    // locale: 'vi',
                    // type: 'topic',
                    // tag: tagSelected,
                    priority: Number(prioritySelected)
                }
                await mutateAsyncEditTopic(editTopicState);
                const editKeywordsState: EditKeywordsState = {
                    texts: listKeywordAuto,
                    topicId: topicId
                }
                await mutateAsyncEditKeywords(editKeywordsState);
                if (topicData?.knowledgeBases?.[0]?.id) {
                    const editKnowledgeState: EditKnowledgeState = {
                        id: topicData?.knowledgeBases?.[0]?.id,
                        // name: 'KB Name',
                        content: contentForExtract || '',
                        topicId: topicId
                    }
                    await mutateAsyncEditKnowledge(editKnowledgeState);
                }
            }

        } catch (error) {
            errorHandler(error);
        } finally {
            setIsLoadingSubmit(false);
            if (topicId) {
                toast.push(
                    <Notification
                        // title={t("common.updateCompleted")}
                        type={'success'}
                    >
                        {t("knowledgeBase.updatePriorityModal.updateSuccess")}
                    </Notification>
                )
            }
            onClose(false);
        }
    };

    const handleOnOpenChange = (val: boolean) => {
        onClose(val);
        // clear state
        if (!val) {
            setTitle('')
            setPrioritySelected('');
            setTagSelected('')
            setContentForExtract('')
            setListKeywordAuto([])
            setUploadType("manual");
        }
    }

    return (
        <Dialog open={isOpened} onOpenChange={handleOnOpenChange} >
            {/* <SheetTrigger asChild>{children}</SheetTrigger> */}
            <DialogContent className="max-w-[40vw]">
                <DialogHeader>
                    <DialogTitle>
                        {t("knowledgeBase.editTopicModal.title")}
                    </DialogTitle>
                </DialogHeader>
                <div className="flex flex-col w-full">
                    <div className="grid w-full mt-8 items-center gap-1.5">
                        <Label htmlFor="title"
                            className="text-black"
                        >
                            {t("knowledgeBase.createTopicModal.form.title")}
                        </Label>
                        <Input type="text"
                            id="title"
                            placeholder={t("knowledgeBase.createTopicModal.form.titlePlaceholder")}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onBlur={() => title && handleExtractKeyword()}
                            disabled={true}
                        />
                    </div>
                    <div className="grid w-full mt-4 items-center gap-1.5">
                        <Label className="text-black" >
                            {t("knowledgeBase.createTopicModal.form.priority")}
                        </Label>
                        <ComboboxWithoutSearch
                            disabled={!isEditPriorityPermission}
                            options={optionsPriority}
                            selected={prioritySelected}
                            setSelected={setPrioritySelected}
                            placeholder={t("knowledgeBase.createTopicModal.form.priorityPlaceholder")}
                        />
                    </div>
                    {/* <div className="grid w-full mt-4 items-center gap-1.5">
                        <Label className="text-black" >
                            {t("knowledgeBase.createTopicModal.form.tag")}
                        </Label>
                        <Combobox
                            options={optionsTag}
                            selected={tagSelected}
                            setSelected={setTagSelected}
                            placeholder={t("knowledgeBase.createTopicModal.form.priorityPlaceholder")}
                            disabled={true}
                        />
                    </div> */}
                    <div className="grid w-full mt-5 items-center gap-3">
                        <Label className="text-black" >
                            {t("knowledgeBase.createTopicModal.form.detailTopicLabel")}
                        </Label>
                        {/* <RadioGroup
                            value={uploadType}
                            onValueChange={(val) => setUploadType(val as "manual" | "upload")}
                            className="flex text-black gap-6"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem className="text-black" value="manual" id="manual" />
                                <Label htmlFor="manual" className="text-sm">
                                    {t("knowledgeBase.createTopicModal.form.uploadType.manual")}
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem className="text-black" value="upload" id="upload" />
                                <Label htmlFor="upload" className="text-sm">
                                    {t("knowledgeBase.createTopicModal.form.uploadType.upload")}
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem className="text-black" value="link" id="link" />
                                <Label htmlFor="link" className="text-sm">
                                    {t("knowledgeBase.createTopicModal.form.uploadType.link")}
                                </Label>
                            </div>
                        </RadioGroup> */}
                        {uploadType === "manual" &&
                            // <Textarea placeholder={t("knowledgeBase.createTopicModal.form.detailTopicPlaceholder")}
                            //     className="resize-none "
                            //     rows={18}
                            //     value={contentForExtract}
                            //     onChange={(e) => setContentForExtract(e.target.value)}
                            //     onBlur={() => contentForExtract && handleExtractKeyword()}
                            //     disabled={true}
                            // />
                            <div
                                className={cn(
                                    "border rounded-md px-4 py-2 overflow-auto max-h-[40vh] [&_a]:text-blue-600 [&_a:hover]:underline",
                                    contentForExtract ? "" : "text-gray-400"
                                )}
                                dangerouslySetInnerHTML={{
                                    __html:
                                    contentForExtract ||
                                    t("knowledgeBase.createTopicModal.form.detailTopicPlaceholder"),
                                }}
                            />
                        }
                        {uploadType === "upload" &&
                            <div className="flex flex-col gap-1 mb-6">
                                <div className="flex items-center justify-start rounded-sm border border-gray-200 w-full px-4 py-2 gap-2 text-sm">
                                    <div className="flex text-blue-600 items-center gap-1 cursor-pointer">
                                        <FiUpload />
                                        {t("knowledgeBase.createTopicModal.uploadFile.chooseFileLabel")}
                                    </div>
                                    <span>
                                        {t("knowledgeBase.createTopicModal.uploadFile.totalFileEmpty")}
                                    </span>
                                </div>
                                <div className="flex text-[11px] justify-between">
                                    <span>
                                        {t("knowledgeBase.createTopicModal.uploadFile.supportFormat")}
                                    </span>
                                    <span>
                                        {t("knowledgeBase.createTopicModal.uploadFile.maximumSize")}
                                    </span>
                                </div>
                            </div>
                        }
                        {uploadType === "link" &&
                            <Textarea placeholder={t("knowledgeBase.createTopicModal.form.detailTopicLinkPlaceholder")}
                                className="resize-none "
                                rows={10}
                                value={contentForExtract}
                                onChange={(e) => setContentForExtract(e.target.value)}
                                onBlur={() => contentForExtract && handleExtractKeyword()}
                            />
                        }
                    </div>

                    {/* keyword gen tự động */}
                    {/* <div className="w-full border border-gray-200 rounded-sm p-3 flex flex-col mt-2 gap-2">
                        <span className="text-gray-500 text-xs flex gap-1.5">
                            {t("knowledgeBase.createTopicModal.keywordTitle")}
                            {isLoadingExtractKeyword && <Loader2 className="animate-spin w-4 h-4 text-blue-600" />}
                        </span>
                        <div className="flex flex-wrap gap-1">
                            {listKeywordAuto.map((keyw, index) => {
                                return <KeywordBadge
                                    label={keyw}
                                    index={index}
                                    onRemove={handleRemoveKeywordAuto}
                                />
                            })}
                        </div>
                    </div> */}


                    {/* <div className="grid w-full mt-5 items-center gap-3">
                        <Label className="text-black" >
                            {t("knowledgeBase.createTopicModal.keywordTitle")}
                        </Label>
                        <div className="flex w-full max-w-sm items-center space-x-2">
                            <Input type="text"
                                placeholder={t("knowledgeBase.createTopicModal.keywordPlaceholder")}
                                value={valueKeywordManual}
                                onInput={(e) => setValueKeywordManual(e.currentTarget.value)}
                            />
                            <Button
                                variant={'primary'}
                                onClick={() => handleAddNewKeyword(valueKeywordManual || '')}
                                className="px-2 gap-1"
                            >
                                <IoMdAdd />
                                {t("knowledgeBase.createTopicModal.btnAddKeyword")}
                            </Button>
                        </div>
                    </div> */}
                </div>

                <DialogFooter className="mt-6">
                    <DialogClose asChild>
                        <Button type="reset" variant={'outline'}>
                            {t("knowledgeBase.createTopicModal.btnClose")}
                        </Button>
                    </DialogClose>
                    <Button type="submit"
                        onClick={submitForm}
                        variant={'primary'}
                        disabled={isCanSubmit || isLoadingSubmit}
                    >
                        {isLoadingSubmit && <Loader2 className="animate-spin w-4 h-4 text-white" />}
                        {t("knowledgeBase.createTopicModal.btnSubmit")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog >
    )
}