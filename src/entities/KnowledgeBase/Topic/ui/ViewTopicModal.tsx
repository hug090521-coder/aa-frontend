import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/shadcn/sheet";
import useTranslation from "@/utils/hooks/useTranslation";
import { useEffect, useRef, useState, type FC } from "react";
import { Combobox } from "./components/Combobox";
import { Textarea } from "@/components/shadcn/textarea";
import type { Topic } from "../types";
import { cn } from "@/lib/utils";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/shadcn/dialog";
import { AlertDialogHeader } from "@/components/shadcn/alert-dialog";
import { Button } from "@/components/shadcn/button";



type ViewTopicModalProps = {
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

export const ViewTopicModal: FC<ViewTopicModalProps> = ({ isOpened, onClose, topicData }) => {
    const { t } = useTranslation();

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
            <DialogContent className="max-w-[40vw]">
                <DialogHeader>
                    <DialogTitle>
                        {t("knowledgeBase.viewTopicModal.title")}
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
                            disabled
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
                            disabled
                            placeholder={t("knowledgeBase.createTopicModal.form.priorityPlaceholder")}
                        />
                    </div>
                    <div className="grid w-full mt-5 items-center gap-3">
                        <Label className="text-black" >
                            {t("knowledgeBase.createTopicModal.form.detailTopicLabel")}</Label>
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
                    </div>

                    {/* keyword gen tự động */}
                    {/* <div className="w-full border border-gray-200 rounded-sm p-3 flex flex-col mt-2 gap-2">
                        <span className="text-gray-500 text-xs flex gap-1.5">
                            {t("knowledgeBase.createTopicModal.keywordTitle")}
                        </span>
                        <div className="flex flex-wrap gap-1">
                            {listKeywordAuto.map((keyw, index) => {
                                return <KeywordBadge
                                    label={keyw}
                                    index={index}
                                    onRemove={() => { }}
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
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant={"outline"}>
                            {t("knowledgeBase.createTopicModal.btnClose")}
                        </Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}