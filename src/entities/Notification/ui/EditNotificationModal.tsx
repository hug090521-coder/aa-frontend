import { Button } from "@/components/shadcn/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/sheet";
import { Notification, toast } from "@/components/ui";
import { errorHandler } from "@/helpers/errorHandler";
import useTranslation from "@/utils/hooks/useTranslation";
import { useEffect, useMemo, useState, type FC } from "react";
import {
  NotificationRecipientType,
  type EditNotificationFormState,
  type Notification as NotificationType,
} from "../types";
import { Loader2 } from "lucide-react";
import { Textarea } from "@/components/shadcn/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/shadcn/form";
import { type SubmitHandler } from "react-hook-form";
import { useEditNotification } from "../lib/useEditNotification";
import { Label } from "@/components/shadcn/label";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/radio-group";
import MultipleSelector, {
  type Option,
} from "@/components/shadcn/multiple-selector";
import { useCreateNotification } from "../lib/useCreateNotification";
import { useCurrentUser } from "@/entities/User/service/userService";
import { RoleCodes } from "@/@types/users";

type EditNotificationModalProps = {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  notificationSelected: NotificationType | null;
};

export const EditNotificationModal: FC<EditNotificationModalProps> = ({
  open,
  onOpenChange,
  notificationSelected,
}) => {
  const { t } = useTranslation();
  const { data: currentUser } = useCurrentUser();
  const [groupsSelected, setGroupsSelected] = useState<Option[]>([]);
  const isAdmin = useMemo(
    () =>
      currentUser?.roles?.some(
        (role) => role.code === RoleCodes.Admin || role.code === RoleCodes.Head
      ),
    [currentUser]
  );
  const {
    editNotificationForm,
    mutateAsync,
    isLoading,
    recipientType,
    setRecipientType,
  } = useEditNotification();

  const { groupOptions } = useCreateNotification();
  const submitForm: SubmitHandler<EditNotificationFormState> = async (
    values
  ) => {
    try {
      if (
        recipientType === NotificationRecipientType.GROUP &&
        values.recipientGroupIds.length === 0
      ) {
        editNotificationForm.setError("recipientGroupIds", {
          message: t("createNotificationModal.form.validRecipientGroupMessage"),
        });
        return;
      }
      const body: EditNotificationFormState = {
        ...values,
        ...(recipientType === NotificationRecipientType.ALL && {
          recipientGroupIds: [],
        }),
        ...(recipientType === NotificationRecipientType.ALL_USERS && {
          recipientGroupIds: ["allUsers"],
        }),
      };
      mutateAsync(body).then(() => {
        toast.push(
          <Notification 
          // title={t("common.updateSuccess")} 
          type={"success"}>
            {t("editNotificationModal.success")}
          </Notification>
        );
        handleOnOpenChange(false);
      });
    } catch (error) {
      errorHandler(error);
    }
  };

  const handleOnOpenChange = (val: boolean) => {
    onOpenChange(val);
    editNotificationForm.reset();
  };

  useEffect(() => {
    if (notificationSelected) {
      const recipientGroupIds = notificationSelected.recipientGroupIds;
      editNotificationForm.setValue("id", notificationSelected.id);
      editNotificationForm.setValue("title", notificationSelected.title);
      editNotificationForm.setValue("message", notificationSelected.message);
      editNotificationForm.setValue("recipientGroupIds", recipientGroupIds);

      if (recipientGroupIds.length === 0) {
        setRecipientType(NotificationRecipientType.ALL);
      } else if (recipientGroupIds[0] === "allUsers") {
        setRecipientType(NotificationRecipientType.ALL_USERS);
      } else {
        setRecipientType(NotificationRecipientType.GROUP);
      }

      setGroupsSelected(
        groupOptions.filter((group) => recipientGroupIds.includes(group.value))
      );
    }
  }, [notificationSelected]);

  return (
    <Sheet open={open} onOpenChange={handleOnOpenChange}>
      <SheetContent className="overflow-y-auto ">
        <SheetHeader>
          <SheetTitle>{t("editNotificationModal.title")}</SheetTitle>
        </SheetHeader>

        <Form {...editNotificationForm}>
          <form
            onSubmit={editNotificationForm.handleSubmit(submitForm)}
            className="mt-6 space-y-4"
          >
            <FormField
              control={editNotificationForm.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("createNotificationModal.form.titleLabel")}
                    <span className="text-red-600"> *</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t(
                        "createNotificationModal.form.titlePlaceholder"
                      )}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={editNotificationForm.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("createNotificationModal.form.messageLabel")}
                    <span className="text-red-600"> *</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t(
                        "createNotificationModal.form.messagePlaceholder"
                      )}
                      {...field}
                      rows={10}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid w-full items-center gap-3">
              <Label className="text-black mt-1.5">
                {t("createNotificationModal.form.recipientsLabel")}
              </Label>
              <RadioGroup
                value={recipientType}
                onValueChange={setRecipientType}
                className="flex flex-col items-start text-black gap-3"
              >
                <div className="flex items-start space-x-2">
                  <RadioGroupItem
                    className="text-black mt-0.5"
                    value={NotificationRecipientType.ALL}
                    id={NotificationRecipientType.ALL}
                    disabled={isAdmin}
                  />
                  <Label
                    htmlFor={NotificationRecipientType.ALL}
                    className="text-sm "
                  >
                    {t("createNotificationModal.form.recipientField.all")}
                    <p className="text-xs text-gray-500 mt-0.5">
                      {t(
                        "createNotificationModal.form.recipientField.allDescription"
                      )}
                    </p>
                  </Label>
                </div>
                <div className="flex items-start space-x-2">
                  <RadioGroupItem
                    className="text-black mt-0.5"
                    value={NotificationRecipientType.GROUP}
                    id={NotificationRecipientType.GROUP}
                    disabled={isAdmin}
                  />
                  <Label
                    htmlFor={NotificationRecipientType.GROUP}
                    className="text-sm"
                  >
                    {t("createNotificationModal.form.recipientField.group")}
                    <p className="text-xs text-gray-500 mt-0.5">
                      {t(
                        "createNotificationModal.form.recipientField.groupDescription"
                      )}
                    </p>
                  </Label>
                </div>
                {recipientType === NotificationRecipientType.GROUP && (
                  <div className="pl-5 w-full">
                    <FormField
                      control={editNotificationForm.control}
                      name="recipientGroupIds"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <MultipleSelector
                              defaultOptions={groupOptions}
                              onChange={(groupOjb) => {
                                field.onChange(
                                  groupOjb.map((group) => group.value)
                                );
                              }}
                              placeholder={t(
                                "createNotificationModal.form.recipientField.selectGroup"
                              )}
                              emptyIndicator={
                                <p className="text-center text-sm leading-10 text-gray-600 dark:text-gray-400">
                                  {t("common.notFound")}
                                </p>
                              }
                              value={groupsSelected}
                              disabled={isAdmin}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}
                <div className="flex items-start space-x-2">
                  <RadioGroupItem
                    value={NotificationRecipientType.ALL_USERS}
                    id={NotificationRecipientType.ALL_USERS}
                    className="text-black mt-0.5"
                  />
                  <Label
                    htmlFor={NotificationRecipientType.ALL_USERS}
                    className="text-sm "
                  >
                    {t("createNotificationModal.form.recipientField.allUsers")}
                    <p className="text-xs text-gray-500 mt-0.5">
                      {t(
                        "createNotificationModal.form.recipientField.allUsersDescription"
                      )}
                    </p>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <SheetFooter className="pt-8">
              <SheetClose asChild>
                <Button type="reset" variant={"outline"}>
                  {t("knowledgeBase.createTopicModal.btnClose")}
                </Button>
              </SheetClose>
              <Button type="submit" variant={"primary"} disabled={isLoading}>
                {isLoading && (
                  <Loader2 className="animate-spin w-4 h-4 text-white" />
                )}
                {t("knowledgeBase.createTopicModal.btnSubmit")}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
};
