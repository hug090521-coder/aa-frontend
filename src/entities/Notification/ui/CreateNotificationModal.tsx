import { Button } from "@/components/shadcn/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/shadcn/sheet";
import { Notification, toast } from "@/components/ui";
import { errorHandler } from "@/helpers/errorHandler";
import useTranslation from "@/utils/hooks/useTranslation";
import { useMemo, type FC } from "react";
import {
  NotificationRecipientType,
  type CreateNotificationFormState,
} from "../types";
import { Loader2 } from "lucide-react";
import { Textarea } from "@/components/shadcn/textarea";
import { useCreateNotification } from "../lib/useCreateNotification";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/shadcn/form";
import { type SubmitHandler } from "react-hook-form";
import { Label } from "@/components/shadcn/label";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/radio-group";
import MultipleSelector from "@/components/shadcn/multiple-selector";
import { useCurrentUser } from "@/entities/User/service/userService";
import { RoleCodes } from "@/@types/users";

type CreateNotificationModalProps = {
  children: React.ReactNode;
  isOpened: boolean;
  onClose: (value: boolean) => void;
};

export const CreateNotificationModal: FC<CreateNotificationModalProps> = (
  props
) => {
  const { children, isOpened, onClose } = props;
  const { t } = useTranslation();
  const { data: currentUser } = useCurrentUser();
  const isAdmin = useMemo(
    () =>
      currentUser?.roles?.some(
        (role) => role.code === RoleCodes.Admin || role.code === RoleCodes.Head
      ),
    [currentUser]
  );
  const {
    createNotificationForm,
    mutateAsync,
    isLoading,
    recipientType,
    setRecipientType,
    groupOptions,
  } = useCreateNotification();

  // useEffect(() => {
  //   if (isOpened) {
  //     if (isAdmin) setRecipientType(NotificationRecipientType.ALL_USERS);
  //     else setRecipientType(NotificationRecipientType.ALL);
  //   }
  // }, [isAdmin, setRecipientType, isOpened]);

  const submitForm: SubmitHandler<CreateNotificationFormState> = async (
    values
  ) => {
    try {
      if (
        recipientType === NotificationRecipientType.GROUP &&
        values.recipientGroupIds.length === 0
      ) {
        createNotificationForm.setError("recipientGroupIds", {
          message: t("createNotificationModal.form.validRecipientGroupMessage"),
        });
        return;
      }
      const body: CreateNotificationFormState = {
        ...values,
        ...(recipientType === NotificationRecipientType.ALL && {
          recipientGroupIds: [],
        }),
        ...(recipientType === NotificationRecipientType.ALL_USERS && {
          recipientGroupIds: ["allUsers"],
        }),
      };
      //   console.log({ body });
      mutateAsync(body).then(() => {
        toast.push(
          <Notification 
          // title={t("common.addSuccess")} 
          type={"success"}>
            {t("createNotificationModal.success")}
          </Notification>
        );
        handleOnOpenChange(false);
      });
    } catch (error) {
      errorHandler(error);
    }
  };

  const handleOnOpenChange = (val: boolean) => {
    onClose(val);
    createNotificationForm.reset();
    setRecipientType(NotificationRecipientType.ALL_USERS);
  };

  return (
    <Sheet open={isOpened} onOpenChange={handleOnOpenChange}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="overflow-y-auto ">
        <SheetHeader>
          <SheetTitle>{t("createNotificationModal.title")}</SheetTitle>
        </SheetHeader>

        <Form {...createNotificationForm}>
          <form
            onSubmit={createNotificationForm.handleSubmit(submitForm)}
            className="mt-5 space-y-3"
          >
            <FormField
              control={createNotificationForm.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">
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
              control={createNotificationForm.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">
                    {t("createNotificationModal.form.messageLabel")}
                    <span className="text-red-600"> *</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t(
                        "createNotificationModal.form.messagePlaceholder"
                      )}
                      {...field}
                      rows={8}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* <FormField
                            control={createNotificationForm.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        Type
                                        <span className="text-red-600"> *</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Combobox
                                            options={typeOptions}
                                            selected={field.value}
                                            setSelected={(val) => field.onChange(val)}
                                            placeholder="Select type..."
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        /> */}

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
                    value={NotificationRecipientType.ALL}
                    id={NotificationRecipientType.ALL}
                    className="text-black mt-0.5"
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
                    value={NotificationRecipientType.GROUP}
                    id={NotificationRecipientType.GROUP}
                    className="text-black mt-0.5"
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
                      control={createNotificationForm.control}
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
                                  {t("createNotificationModal.notFound")}
                                </p>
                              }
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
              {/* <div className="items-top flex space-x-2 mt-2">
                                <Checkbox
                                    id="terms1"
                                    checked={true}
                                    disabled={true}
                                />
                                <div className="grid gap-1.5 leading-none">
                                    <label
                                        htmlFor="terms1"
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                    >
                                        {t("createNotificationModal.form.recipientsAll")}
                                    </label>
                                    <p className="text-xs text-muted-foreground">
                                        {t("createNotificationModal.form.recipientsAllDes")}
                                    </p>
                                </div>
                            </div> */}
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
