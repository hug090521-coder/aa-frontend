import { useCreateUserModal } from "../lib/useCreateUserModal";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/shadcn/form";
import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/shadcn/dialog";
import { Input } from "@/components/shadcn/input";

import MultipleSelector from "@/components/shadcn/multiple-selector";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { type FC } from "react";

type CreateUserModalProps = {
  children: React.ReactNode;
};

export const CreateUserModal: FC<CreateUserModalProps> = (
  { children }
) => {
  const { t } = useTranslation();

  const {
    isOpendCreateUserModal,
    setIsOpendCreateUserModal,
    onOpenCreateUserModalChange,
    rolesOptions,
    isLoading,
    createUserForm,
    submitForm,
  } = useCreateUserModal();

  return (
    <Dialog
      open={isOpendCreateUserModal}
      onOpenChange={onOpenCreateUserModalChange}
    >
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("user.modal.addTitle")}</DialogTitle>
        </DialogHeader>
        <Form {...createUserForm}>
          <form
            onSubmit={createUserForm.handleSubmit(submitForm)}
            className="space-y-4"
          >
            <FormField
              control={createUserForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Email
                    <span className="text-red-600"> *</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={createUserForm.control}
              name="refId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("user.modal.refId")}
                  </FormLabel>
                  <FormControl>
                    <Input placeholder={t("user.modal.refId")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={createUserForm.control}
              name="roleIds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("user.modal.role")}
                    <span className="text-red-600"> *</span>
                  </FormLabel>
                  <MultipleSelector
                    defaultOptions={rolesOptions}
                    onChange={(rolesObject) => {
                      field.onChange(rolesObject.map((role) => role.value));
                    }}
                    placeholder={t("user.modal.selectRole")}
                    emptyIndicator={
                      <p className="text-center text-sm leading-10 text-gray-600 dark:text-gray-400">
                        {t("common.notFound")}
                      </p>
                    }
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="!mt-10 flex justify-end gap-2">
              <Button
                variant={"outline"}
                type="reset"
                onClick={() => setIsOpendCreateUserModal(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit" variant={"primary"} disabled={isLoading}>
                {isLoading && <Loader2 className=" animate-spin" />}
                {t("common.save")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
