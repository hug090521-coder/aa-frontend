import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/shadcn/sheet";
import useTranslation from "@/utils/hooks/useTranslation";
import { useState, type FC } from "react";
import { Combobox } from "./components/Combobox";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/radio-group";
import { Textarea } from "@/components/shadcn/textarea";
import { IoMdAdd } from "react-icons/io";
import { FiUpload } from "react-icons/fi";
import { KeywordBadge } from "./components/KeywordBadge";
import { fetchExtractKeywordsFromContent } from "../service/topicService";
import { Loader2 } from "lucide-react";
import type { CreateTopicFormState, Topic } from "../types";
import { useCreateTopic } from "../lib/useCreateTopic";
import { errorHandler } from "@/helpers/errorHandler";
import { useCreateKeywords } from "../../Keyword/lib/useCreateKeywords";
import type { CreateKeywordsState } from "../../Keyword/types";
import { useCreateKnowledge } from "../../Knowledge/lib/useCreateKnowledge";
import type { CreateKnowledgeState } from "../../Knowledge/types";
import { Notification, toast } from "@/components/ui";



type CreateTopicModalProps = {
    children: React.ReactNode;
    isOpened: boolean;
    onClose: (value: boolean) => void;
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

export const CreateTopicModal: FC<CreateTopicModalProps> = (props) => {
    const { children, isOpened, onClose } = props;
    const { t } = useTranslation();

    // schema form
    const [title, setTitle] = useState<string>();
    const [prioritySelected, setPrioritySelected] = useState('');
    const [tagSelected, setTagSelected] = useState('');
    const [contentForExtract, setContentForExtract] = useState<string>();
    const [uploadType, setUploadType] = useState<"manual" | "upload" | "link">("manual");

    const [listKeywordAuto, setListKeywordAuto] = useState<string[]>([])
    // const [listKeywordManual, setListKeywordManual] = useState<string[]>([])

    const handleRemoveKeywordAuto = (index: number) => {
        setListKeywordAuto(prev => {
            const listKwCopy = [...prev];
            listKwCopy.splice(index, 1);
            return listKwCopy;
        })
    }
    // const handleRemoveKeywordManual = (index: number) => {
    //     setListKeywordManual(prev => {
    //         const listKwCopy = [...prev];
    //         listKwCopy.splice(index, 1);
    //         return listKwCopy;
    //     })
    // }
    const [valueKeywordManual, setValueKeywordManual] = useState<string>()
    const handleAddNewKeyword = (text: string) => {
        if (!text) return
        setListKeywordAuto(prev => [...new Set([...prev, text])])
        setValueKeywordManual('');
    }

    const [isLoadingSubmit, setIsLoadingSubmit] = useState(false);
    const [isLoadingExtractKeyword, setIsLoadingExtractKeyword] = useState<boolean>(false);
    const handleExtractKeyword = async () => {
        setIsLoadingExtractKeyword(true);
        fetchExtractKeywordsFromContent(title || '', contentForExtract || '')
            .then(res => setListKeywordAuto(prev => [...new Set([...prev, ...res])]))
            .catch()
            .finally(() => setIsLoadingExtractKeyword(false));
    }

    // const sheetProps = {
    //     ...(isOpened !== undefined && { open: isOpened }),
    //     ...(onClose && { onOpenChange: onClose }),
    // };

    const {
        mutateAsync: mutateAsyncCreateTopic,
        isPending: isPendingCreateTopic,
        isSuccess: isSuccessCreateTopic
    } = useCreateTopic();
    const {
        mutateAsync: mutateAsyncCreateKeywords,
        isPending: isPendingCreateKeywords,
        isSuccess: isSuccessCreateKeywords
    } = useCreateKeywords();
    const {
        mutateAsync: mutateAsyncCreateKnowledge,
        isPending: isPendingCreateKnowledge,
        isSuccess: isSuccessCreateKnowledge
    } = useCreateKnowledge();


    const isCanSubmit = !(title && prioritySelected && contentForExtract)
    // const isLoadingSubmit = (isPendingCreateTopic && isPendingCreateKeywords && isPendingCreateKnowledge)


    const submitForm = async () => {
        setIsLoadingSubmit(true);
        try {
            const createTopicState: CreateTopicFormState = {
                title: title || '',
                locale: 'vi',
                type: 'topic',
                tag: tagSelected,
                priority: Number(prioritySelected)
            }
            const topicRes = await mutateAsyncCreateTopic(createTopicState) as Topic;
            const createKeywordState: CreateKeywordsState = {
                texts: listKeywordAuto,
                topicId: topicRes.id || ''
            }
            await mutateAsyncCreateKeywords(createKeywordState);
            const createKnowledgeState: CreateKnowledgeState = {
                name: 'KB Name',
                content: contentForExtract || '',
                topicId: topicRes.id || ''
            }
            await mutateAsyncCreateKnowledge(createKnowledgeState);

        } catch (error) {
            errorHandler(error);
        } finally {
            setIsLoadingSubmit(false);
            // if (isSuccessCreateTopic && isSuccessCreateKeywords && isSuccessCreateKnowledge) {
            toast.push(
                <Notification
                    // title={t("success")}
                    type={'success'}
                >
                    {t("success")}
                </Notification>
            )
            // }
            onClose(false);
        }
    };

    const handleOnOpenChange = (val: boolean) => {
        onClose(val);
        // clear state
        setTitle('')
        setPrioritySelected('');
        setTagSelected('')
        setContentForExtract('')
        setListKeywordAuto([])
        setUploadType("manual");
    }

    return (
        <Sheet open={isOpened} onOpenChange={handleOnOpenChange} >
            <SheetTrigger asChild>{children}</SheetTrigger>
            <SheetContent className="overflow-y-auto ">
                <SheetHeader >
                    <SheetTitle >
                        {t("knowledgeBase.createTopicModal.title")}
                    </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col w-full    ">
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
                        />
                    </div>
                    <div className="grid w-full mt-4 items-center gap-1.5">
                        <Label className="text-black" >
                            {t("knowledgeBase.createTopicModal.form.priority")}
                        </Label>
                        <Combobox
                            options={optionsPriority}
                            selected={prioritySelected}
                            setSelected={setPrioritySelected}
                            placeholder={t("knowledgeBase.createTopicModal.form.priorityPlaceholder")}
                        />
                    </div>
                    <div className="grid w-full mt-4 items-center gap-1.5">
                        <Label className="text-black" >
                            {t("knowledgeBase.createTopicModal.form.tag")}
                        </Label>
                        <Combobox
                            options={optionsTag}
                            selected={tagSelected}
                            setSelected={setTagSelected}
                            placeholder={t("knowledgeBase.createTopicModal.form.priorityPlaceholder")}
                        />
                    </div>
                    <div className="grid w-full mt-5 items-center gap-3">
                        <Label className="text-black" >
                            {t("knowledgeBase.createTopicModal.form.detailTopicLabel")}
                        </Label>
                        <RadioGroup
                            value={uploadType}
                            onValueChange={(val) => setUploadType(val as "manual" | "upload" | "link")}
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
                        </RadioGroup>
                        {uploadType === "manual" &&
                            <Textarea placeholder={t("knowledgeBase.createTopicModal.form.detailTopicPlaceholder")}
                                className="resize-none "
                                rows={10}
                                value={contentForExtract}
                                onChange={(e) => setContentForExtract(e.target.value)}
                                onBlur={() => contentForExtract && handleExtractKeyword()}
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
                    <div className="w-full border border-gray-200 rounded-sm p-3 flex flex-col mt-2 gap-2">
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
                    </div>


                    <div className="grid w-full mt-5 items-center gap-3">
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
                        {/* <div className="flex flex-wrap gap-1">
                            {listKeywordManual.map((keyw, index) => {
                                return <KeywordBadge
                                    label={keyw}
                                    index={index}
                                    onRemove={handleRemoveKeywordManual}
                                />
                            })}
                        </div> */}

                    </div>
                </div>

                <SheetFooter className="mt-6">
                    <SheetClose asChild>
                        <Button type="reset" variant={'outline'}>
                            {t("knowledgeBase.createTopicModal.btnClose")}
                        </Button>
                    </SheetClose>
                    <Button type="submit"
                        onClick={submitForm}
                        variant={'primary'}
                        disabled={isCanSubmit || isLoadingSubmit}
                    >
                        {isLoadingSubmit && <Loader2 className="animate-spin w-4 h-4 text-white" />}
                        {t("knowledgeBase.createTopicModal.btnSubmit")}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet >
    )
}