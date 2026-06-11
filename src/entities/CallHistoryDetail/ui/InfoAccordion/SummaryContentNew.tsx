import { Button } from "@/components/shadcn/button";
import type { SummaryHistory, Summary } from "@/entities/Call/types";
import { type SummaryTemplate } from "@/entities/SummaryTemplate/types";
import { useEffect, useMemo, useState } from "react";
import { IoCopyOutline } from "react-icons/io5";
import { SummaryCombobox } from "./components/SummaryCombobox";
import useTranslation from "@/utils/hooks/useTranslation";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/shadcn/tabs";
import {
    ACTIVE_TAB,
    useSummaryContentAccordion,
} from "../../lib/useSummaryContentAccordion";
import { Combobox } from "@/components/shared/Combobox";
import { cn, formatDatetimeAndHour } from "@/lib/utils";
import { FiEdit, FiSave } from "react-icons/fi";
import { AiOutlineBug } from "react-icons/ai";
import { getFullname } from "@/entities/UserGroup/util/util";
import { ConfirmEditSummaryModal } from "./components/ConfirmEditSummaryModal";
import { Loader2 } from "lucide-react";
import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import ReportErrorSummaryModal from "./components/ReportErrorSummaryModal";
import { PermissionCode } from "@/@types/users";
import { generateNodeListText } from "../../lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import CustomTooltip from "@/components/template/CustomTooltip";
import { useToast } from "@/hooks/use-toast";
import { onCopyText } from "@/utils/util";

type Props = {
    summaries: Summary[];
    summaryTemplates: SummaryTemplate[];
    summaryHistory: SummaryHistory[];
    callId: string;
    summaryReportList: TSummaryReport[];
};

export const SummaryContent = ({
    summaries,
    summaryTemplates,
    summaryHistory,
    callId,
    summaryReportList,
}: Props) => {
    const { t } = useTranslation();
    const { toast: shadcnToast } = useToast();
    const { hasPermission } = usePermissions();

    // Dùng để đánh dấu lần đầu vào sẽ chọn Summary Template đầu tiên, những lần sau không chọn lại
    const [isFirstTime, setIsFirstTime] = useState(false);

    const hasCreateSummaryPermission = hasPermission(PermissionCode.CREATE_SUMMARY);
    const hasEditSummaryPermission = hasPermission(PermissionCode.EDIT_SUMMARY);
    const isReportSummaryErrorPermission = hasPermission(PermissionCode.REPORT_SUMMARY_ERROR);

    const {
        activeTab,
        templateNotUsedSelected,
        templateUsedSelected,
        isEditSummary,
        contentSummaryDisplay,
        isOpenConfirm,
        summaryIdSelected,
        summarySelected,
        isLoadingRequestCallSummary,

        setActiveTab,
        setTemplateNotUsedSelected,
        setTemplateUsedSelected,
        setIsEditSummary,
        setContentSummaryDisplay,
        setIsOpenConfirm,
        setSummaryIdSelected,
        setSummarySelected,
        mutateAsyncRequestCallSummary,
    } = useSummaryContentAccordion();

    const [openReportError, setOpenReportError] = useState(false);

    const templateNotUsedOptions = useMemo(() => {
        if (!summaryTemplates) {
            return [];
        }
        return summaryTemplates
            .filter(
                (template) =>
                    (summaries?.every(
                        (summary) => summary.summaryTemplateId !== template.id
                    ) && !template.deleted) ?? true
            )
            .map((template) => ({
                value: template.id,
                label: template.name,
            }));
    }, [summaries, summaryTemplates]);

    const templateUsedOptions = useMemo(() => {
        if (!summaries) {
            return [];
        }
        return summaries.map((summary) => ({
            value: summary.summaryTemplate?.id || "",
            label: summary.summaryTemplate?.name || "",
        }));
    }, [summaries]);

    const requestSummaryTotal = useMemo<number>(() => {
        if (!summaryHistory) {
            return 0;
        }
        return summaryHistory.filter((item) => item.action === "create").length;
    }, [summaryHistory]);

    const handleRequestSummary = async () => {
        mutateAsyncRequestCallSummary({
            callId,
            summaryTemplateId: templateNotUsedSelected,
        }).then(() => {
            toast.push(
                <Notification title={t("callHistoryDetail.summary.title")} type={"success"}>
                    {t("callHistoryDetail.summary.createSuccess")}
                </Notification>
            );
            setTemplateNotUsedSelected("");
            setTemplateUsedSelected(templateNotUsedSelected);
        }).catch((error: any) => {
            const dataErrors = error?.response.errors[0].data;
            const codeErrors = error?.response.errors[0].code;

            if (codeErrors === "SUMMARY_TEMPLATE_ALREADY_EXISTS") {
                setTemplateNotUsedSelected("");
            }

            return toast.push(
                <Notification
                    // title={t("errors.title")}
                    type={"danger"}
                >
                    {t(`errors.${error?.response.errors[0].code}`, {
                        name: dataErrors?.name,
                        groupName: dataErrors?.groupName,
                    })}
                </Notification>
            );
        })
    };

    const handleCopy = (text: string) => {
        onCopyText(text, shadcnToast, t)
    }

    useEffect(() => {
        if (templateUsedOptions.length > 0 && !isFirstTime) {
            setTemplateUsedSelected(templateUsedOptions[0].value);
            setIsFirstTime(true)
        }
    }, [templateUsedOptions]);

    useEffect(() => {
        if (summaries) {
            const summary = summaries.find(
                (item) => item.summaryTemplateId === templateUsedSelected
            );
            const content = summary?.summary
                ? summary.summary
                : (
                    generateNodeListText(summary?.metadata, item => item.display) || ''
                );
            setContentSummaryDisplay(content);
            setSummaryIdSelected(summary?.id || "");
            setSummarySelected(summary);
        }
        setIsEditSummary(false);
    }, [templateUsedSelected, summaries]);

    const onEditSuccess = () => {
        setIsEditSummary(false);
    };

    return (
        <>
            <ConfirmEditSummaryModal
                open={isOpenConfirm}
                onOpenChange={setIsOpenConfirm}
                summaryId={summaryIdSelected}
                newSummary={contentSummaryDisplay}
                onSuccess={onEditSuccess}
            />
            <Tabs
                defaultValue={activeTab}
                onValueChange={(val) => setActiveTab(val)}
                className="w-full"
            >
                <TabsList className="flex gap-2 w-fit">
                    <TabsTrigger value={ACTIVE_TAB.SUMMARY}>
                        {t("callHistoryDetail.callSummary.summary")}
                    </TabsTrigger>
                    <TabsTrigger value={ACTIVE_TAB.HISTORY}>
                        {t("callHistoryDetail.callSummary.history")}
                    </TabsTrigger>
                </TabsList>
                <TabsContent value={ACTIVE_TAB.SUMMARY} className="w-full">
                    {hasCreateSummaryPermission && <div className="flex items-center justify-start gap-2 w-full">
                        <Combobox
                            options={templateNotUsedOptions}
                            selected={templateNotUsedSelected}
                            setSelected={setTemplateNotUsedSelected}
                            placeholder={t("cmWorking.summary.selectTemplatePlaceholder")}
                            className="max-w-32 xl:max-w-44 2xl:max-w-72  px-2"
                        />
                        <Button
                            variant="primary"
                            size={"sm"}
                            disabled={
                                !templateNotUsedSelected ||
                                isLoadingRequestCallSummary ||
                                requestSummaryTotal >= 3
                            }
                            onClick={() => handleRequestSummary()}
                        >
                            {isLoadingRequestCallSummary ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                t("callHistoryDetail.callSummary.summary")
                            )}{" "}
                            ({requestSummaryTotal})
                        </Button>
                    </div>}
                    <div className="flex gap-1 mt-1 items-center justify-start text-black">
                        <span className="text-[13px]">{t("callHistoryDetail.callSummary.templateSelecting")}:</span>
                        <SummaryCombobox
                            className={"max-w-[150px] xl:max-w-48 2xl:max-w-52"}
                            options={templateUsedOptions}
                            selected={templateUsedSelected}
                            setSelected={setTemplateUsedSelected}
                            placeholder={t("cmWorking.summary.selectTemplatePlaceholder")}
                        />
                    </div>
                    <div className="w-full h-52 border border-gray-200 rounded-md">
                        <textarea
                            className={cn(
                                "h-full w-full p-2.5 whitespace-pre-wrap rounded-md overflow-y-auto text-black",
                                !isEditSummary && "bg-gray-50"
                            )}
                            style={{ resize: "none" }}
                            value={contentSummaryDisplay}
                            readOnly={!isEditSummary}
                            onChange={(e) => setContentSummaryDisplay(e.target.value)}
                        />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-black gap-1">
                        <CustomTooltip title={t("callHistoryDetail.callSummary.btnCopy")}>
                            <Button
                                variant="outline"
                                size={"sm"}
                                disabled={!contentSummaryDisplay}
                                onClick={() => handleCopy(contentSummaryDisplay)}
                                className="w-full gap-1"
                            >
                                <IoCopyOutline />
                                <span className="xl:inline hidden">
                                    {t("callHistoryDetail.callSummary.btnCopy")}
                                </span>
                            </Button>
                        </CustomTooltip>
                        {!isEditSummary && hasEditSummaryPermission && (
                            <CustomTooltip title={t("callHistoryDetail.callSummary.btnEdit")}>
                                <Button
                                    variant="outline"
                                    size={"sm"}
                                    className="w-full gap-1"
                                    disabled={!contentSummaryDisplay}
                                    onClick={() => setIsEditSummary((prev) => !prev)}
                                >
                                    <FiEdit />
                                    <span className="truncate xl:inline hidden">
                                        {t("callHistoryDetail.callSummary.btnEdit")}
                                    </span>
                                </Button>
                            </CustomTooltip>
                        )}
                        {isEditSummary && hasEditSummaryPermission && (
                            <CustomTooltip title={t("callHistoryDetail.callSummary.btnSave")}>
                                <Button
                                    variant="primary"
                                    size={"sm"}
                                    className="w-full gap-1"
                                    onClick={() => setIsOpenConfirm(true)}
                                >
                                    <FiSave />
                                    <span className="truncate xl:inline hidden">
                                        {t("callHistoryDetail.callSummary.btnSave")}
                                    </span>
                                </Button>
                            </CustomTooltip>
                        )}
                        {
                            isReportSummaryErrorPermission &&
                            <ReportErrorSummaryModal
                                open={openReportError}
                                callId={callId}
                                templateSelected={summaryTemplates.find(
                                    (template) => template.id === templateUsedSelected
                                )}
                                summary={summarySelected}
                                reportError={summaryReportList.find(
                                    (report) => report.templateId === templateUsedSelected
                                )}
                                onOpenChange={setOpenReportError}
                            >
                                <CustomTooltip title={t("callHistoryDetail.callSummary.btnReportError")}>
                                    <Button
                                        disabled={!contentSummaryDisplay}
                                        variant="outline"
                                        size={"sm"}
                                        className="w-full"
                                        onClick={() => setOpenReportError(true)}
                                    >
                                        <AiOutlineBug />
                                        <span className="truncate xl:inline hidden">
                                            {t("callHistoryDetail.callSummary.btnReportError")}
                                        </span>
                                    </Button>
                                </CustomTooltip>
                            </ReportErrorSummaryModal>
                        }
                    </div>
                </TabsContent>
                <TabsContent value={ACTIVE_TAB.HISTORY} className="w-full">
                    <div className="mt-4 flex flex-col gap-4 h-52 overflow-y-auto">
                        {summaryHistory && summaryHistory?.length === 0 ? (
                            <p className="italic">
                                {t("callHistoryDetail.callSummary.historyEmpty")}
                            </p>
                        ) : (
                            summaryHistory.map((item) => (
                                <SummaryHistoryItem
                                    key={item.id}
                                    createdAt={item.createdAt}
                                    fullname={getFullname(
                                        item.actor.firstName,
                                        item.actor.lastName,
                                        item.actor.email
                                    )}
                                    agentId={item.actorId}
                                    action={item.action}
                                    summaryTemplateName={item.summaryTemplate.name}
                                />
                            ))
                        )}
                    </div>
                </TabsContent>
            </Tabs>
        </>
    );
};

type SummaryHistoryItemProps = {
    createdAt: Date;
    fullname: string;
    action: string;
    summaryTemplateName: string;
    agentId: string;
};
const SummaryHistoryItem = ({
    createdAt,
    fullname,
    action,
    summaryTemplateName,
    agentId
}: SummaryHistoryItemProps) => {
    const { t } = useTranslation();

    const content = useMemo(() => {
        switch (action) {
            case "create":
                return t("callHistoryDetail.callSummary.historyActionCreate", { template_name: `<b>${summaryTemplateName}</b>` });
            case "edit":
                return t("callHistoryDetail.callSummary.historyActionEdit", { template_name: `<b>${summaryTemplateName}</b>` });
            case "error-report":
                return t("callHistoryDetail.callSummary.historyActionReportError", { template_name: `<b>${summaryTemplateName}</b>` });
            default:
                return "";
        }
    }, [t, action, summaryTemplateName]);

    return (
        <div className="flex flex-col gap-0.5 text-black">
            <p className="text-xs text-gray-500">
                {formatDatetimeAndHour(createdAt)}
            </p>
            <p className="font-semibold">{fullname}, {t('callHistoryDetail.agentId')}: {agentId}</p>
            <p
                className="text-gray-700"
                dangerouslySetInnerHTML={{ __html: content ?? "" }}
            />
        </div>
    );
};
