import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/radio-group";
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/shadcn/sheet";
import { useCallback, useEffect, useMemo, useRef, useState, type FC } from "react";
import { SUMMARY_TYPE, type SummaryTemplate } from "../types";
import { useSummaryTemplate } from "../lib/useSummaryTemplate";
import { Checkbox } from "@/components/shadcn/checkbox";
import { IoIosInformationCircleOutline } from "react-icons/io";
import CustomTooltip from "@/components/template/CustomTooltip";
import { Notification, toast } from "@/components/ui";
import { errorHandler } from "@/helpers/errorHandler";
import useTranslation from "@/utils/hooks/useTranslation";
import { Loader2 } from "lucide-react";
import { type NodeNameChecked } from "./CreateSummaryTemplateModal";
import { ComboboxWithoutSearch } from "@/components/shared/ComboboxWithoutSearch";
import { CALL_TYPE } from "@/entities/CallHistory/types";


type EditSummaryTemplateModalProps = {
    isOpened: boolean;
    onOpen: (value: boolean) => void;
    summaryTemplateSelected: SummaryTemplate | null;
};

export const EditSummaryTemplateModal: FC<EditSummaryTemplateModalProps> = (
    { isOpened, onOpen, summaryTemplateSelected }
) => {
    const { t } = useTranslation();
    const {
        nodeGroups,
        refetchNodeGroups,
        mutateAsyncEdit,
    } = useSummaryTemplate();

    // schema form
    const [summaryTemplateId, setSummaryTemplateId] = useState<string>();
    const [name, setName] = useState<string>('');
    const [type, setType] = useState<string>(SUMMARY_TYPE.FULL);
    const [nodeNames, setNodeNames] = useState<NodeNameChecked[] | []>();

    const [isErrorMaxChecked, setIsErrorMaxChecked] = useState(false);
    const [isErrorMinChecked, setIsErrorMinChecked] = useState(false);
    const [isLoadingSubmit, setIsLoadingSubmit] = useState(false);

    const [validateErrorName, setValidateErrorName] = useState<{ isError: boolean, message: string }>({
        isError: false, message: ''
    });
    const nameInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (summaryTemplateSelected) {
            setSummaryTemplateId(summaryTemplateSelected?.id || '');
            setName(summaryTemplateSelected?.name || '');
            setType(summaryTemplateSelected?.type || '');
            setNodeGroupSelected(summaryTemplateSelected.nodes?.[0]?.nodeGroupId || "");
        }
    }, [summaryTemplateSelected])

    const handleOnOpenChange = (val: boolean) => {
        onOpen(val);
        // clear state
        if (!val) {
            clearState();
        }
    }

    const clearState = () => {
        setName('');
        setType(SUMMARY_TYPE.FULL);
        setIsErrorMaxChecked(false);
        setIsErrorMinChecked(false);
        setIsLoadingSubmit(false);
        setValidateErrorName({
            isError: false, message: ''
        });
        setNodeGroupSelected(nodeGroupOptions?.[0]?.value || '')
    }

    const onChangeName = (val: string) => {
        setName(val);
        if (val?.trim()) {
            setValidateErrorName({ isError: false, message: '' });
        } else {
            setValidateErrorName({ isError: true, message: t("summaryTemplate.createModal.form.nameRequired") });
        }
    }

    const validateMinNodeChecked = useCallback(() => {
        if (type === SUMMARY_TYPE.MAIN) {
            setIsErrorMinChecked(false);
            return true;
        }
        const nodesChecked = nodeNames?.filter(x => x.checked);
        if (!nodesChecked || nodesChecked?.length < 1) {
            setIsErrorMinChecked(true);
            return false;
        }
        setIsErrorMinChecked(false);
        return true;
    }, [nodeNames, type])

    const nodeGroupOptions = useMemo(() => {
        if (Array.isArray(nodeGroups) && nodeGroups.length > 0) {
            return nodeGroups.map(item => ({
                label: item.name,
                value: item.id
            }));
        }
        return [];
    }, [nodeGroups])
    const [nodeGroupSelected, setNodeGroupSelected] = useState<string>('');

    const onCheckedNodeName = (nodeId: string, checked: boolean) => {
        const nodesChecked = nodeNames?.filter(x => x.checked);
        if (nodesChecked && nodesChecked?.length >= 5 && checked) {
            setIsErrorMaxChecked(true);
            return;
        }
        setNodeNames(prev => prev?.map(node => {
            if (node.id === nodeId) {
                return { ...node, checked }
            }
            return node;
        }));
        setIsErrorMaxChecked(false);
    }

    const submitForm = async () => {
        if (!name.trim()) return;
        if (!validateMinNodeChecked()) return;
        setIsLoadingSubmit(true);
        try {
            if (summaryTemplateId) {
                const direction = nodeGroups?.find(x => x.id === nodeGroupSelected)?.direction || CALL_TYPE.CALLIN;
                mutateAsyncEdit({
                    id: summaryTemplateId,
                    name: name.trim(),
                    direction,
                    type,
                    nodeIds: type === SUMMARY_TYPE.MAIN
                        ? []
                        : nodeNames?.filter(x => x.checked).map(x => x.id)
                })
                    .then(() => {
                        toast.push(
                            <Notification
                                // title={t("common.updateSuccess")}
                                type={'success'}
                            >
                                {t("summaryTemplate.editModal.success")}
                            </Notification>
                        )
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
                        setIsLoadingSubmit(false);
                    });
            }
        } catch (error) {
            errorHandler(error);
        } finally {
            // clearState();
        }
    }

    useEffect(() => {
        if (Array.isArray(nodeGroups) && nodeGroups.length > 0 && summaryTemplateSelected) {
            const nodeIdOriginal = summaryTemplateSelected?.nodes?.map(x => x.id) || [];
            const nodeNameByGroups = nodeGroups.find(x => x.id === nodeGroupSelected);
            setNodeNames(nodeNameByGroups?.nodes?.map(node => {
                if (nodeIdOriginal.includes(node.id)) {
                    return { ...node, checked: true }
                } else {
                    return { ...node, checked: false }
                }
            }));
        }
    }, [nodeGroupSelected, nodeGroups, summaryTemplateSelected])

    useEffect(() => {
        if (isOpened) {
            refetchNodeGroups();
        }
    }, [isOpened])

    useEffect(() => {
        validateMinNodeChecked();
    }, [nodeNames])

    return (
        <Sheet open={isOpened} onOpenChange={handleOnOpenChange} >
            <SheetContent className="overflow-y-auto ">
                <SheetHeader >
                    <SheetTitle >
                        {t("summaryTemplate.editModal.title")}
                    </SheetTitle>
                </SheetHeader>

                <div className="flex flex-col w-full gap-5">
                    <div className="grid w-full mt-8 items-center gap-2">
                        <Label htmlFor="name"
                            className="text-black font-semibold"
                        >
                            {t("summaryTemplate.createModal.form.name")}
                            {/* <span className="text-red-500"> *</span> */}
                        </Label>
                        <Input type="text"
                            id="name"
                            placeholder={t("summaryTemplate.createModal.form.namePlaceholder")}
                            value={name}
                            onChange={(e) => onChangeName(e.target.value)}
                            ref={nameInputRef}
                        />
                        {validateErrorName.isError &&
                            <p className="text-red-600 text-xs" >
                                {validateErrorName.message}
                            </p>
                        }
                    </div>
                    <div className="grid w-full  items-center gap-4">
                        <Label className="text-black  font-semibold" >
                            {t("summaryTemplate.createModal.form.type")}
                        </Label>
                        <RadioGroup
                            value={type}
                            onValueChange={setType}
                            disabled={true}
                            className="flex items-center text-black gap-8"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem className="text-black" value={SUMMARY_TYPE.MAIN} id={SUMMARY_TYPE.MAIN} />
                                <Label htmlFor={SUMMARY_TYPE.MAIN} className="text-sm">
                                    {t("summaryTemplate.summaryTemplateType.MAIN")}
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem className="text-black" value={SUMMARY_TYPE.FULL} id={SUMMARY_TYPE.FULL} />
                                <Label htmlFor={SUMMARY_TYPE.FULL} className="text-sm">
                                    {t("summaryTemplate.summaryTemplateType.FULL")}
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem className="text-black" value={SUMMARY_TYPE.BOTH} id={SUMMARY_TYPE.BOTH} />
                                <Label htmlFor={SUMMARY_TYPE.BOTH} className="text-sm">
                                    {t("summaryTemplate.summaryTemplateType.BOTH")}
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>
                    {type !== SUMMARY_TYPE.MAIN &&
                        <>
                            <div className="grid w-full items-center gap-2">
                                <Label className="text-black font-semibold" >
                                    {t("summaryTemplate.createModal.form.nodeGroup.label")}
                                </Label>
                                <ComboboxWithoutSearch
                                    options={nodeGroupOptions}
                                    selected={nodeGroupSelected}
                                    setSelected={setNodeGroupSelected}
                                    placeholder={t("summaryTemplate.createModal.form.nodeGroup.placeholder")}
                                />
                            </div>
                            <div className="grid w-full items-center gap-1.5">
                                <Label className="text-black font-semibold" >
                                    {t("summaryTemplate.createModal.form.nodeName.label")}
                                </Label>
                                <p className="text-gray-600 text-sm" >
                                    {t("summaryTemplate.createModal.form.nodeName.selectHint")}
                                </p>
                                {isErrorMaxChecked &&
                                    <p className="text-red-600 text-xs" >
                                        {t("summaryTemplate.createModal.form.nodeName.maxError")}
                                    </p>
                                }
                                {isErrorMinChecked &&
                                    <p className="text-red-600 text-xs" >
                                        {t("summaryTemplate.createModal.form.nodeName.minError")}
                                    </p>
                                }
                                <div className=" mt-1 flex flex-col gap-1.5">
                                    {nodeNames?.map(node => (
                                        <div
                                            key={node.id}
                                            className="w-full flex items-center justify-between border border-gray-200 rounded-md p-2">
                                            <div className="flex items-center gap-1 cursor-pointer" >
                                                <Checkbox
                                                    id={node.id}
                                                    checked={node.checked}
                                                    onCheckedChange={(val: boolean) => onCheckedNodeName(node.id, val)}
                                                />
                                                <Label
                                                    htmlFor={node.id}
                                                    className="text-[13px] text-black"
                                                >
                                                    {node.name}
                                                </Label>
                                            </div>
                                            <CustomTooltip
                                                render={() => (<p className="text-xs whitespace-pre-line"
                                                    dangerouslySetInnerHTML={{ __html: node?.description || '' }}
                                                />)}
                                                position="left"
                                                className="max-w-[300px]"
                                            >
                                                <span> <IoIosInformationCircleOutline /> </span>
                                            </CustomTooltip>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    }
                </div>

                <SheetFooter className="mt-6">
                    <SheetClose asChild>
                        <Button type="reset" variant={'outline'}>
                            {t("common.cancel")}
                        </Button>
                    </SheetClose>
                    <Button type="submit"
                        onClick={submitForm}
                        variant={'primary'}
                        disabled={!name.trim() || isLoadingSubmit}
                    >
                        {isLoadingSubmit && <Loader2 className="animate-spin w-4 h-4 text-white" />}
                        {t("common.update")}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet >
    );
};