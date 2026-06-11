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
} from "@/components/shadcn/dialog";
import { Input } from "@/components/shadcn/input";

import MultipleSelector, { type Option } from "@/components/shadcn/multiple-selector";
import { useEditUserModal } from "../lib/useEditUserModal";
import { useEffect, useState, type Dispatch, type FC, type SetStateAction } from "react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { type User } from "@/@types/users";

type EditUserModalProps = {
  isOpend: boolean;
  setClose: Dispatch<SetStateAction<boolean>>;
  userData: User | null;
};

export const EditUserModal: FC<EditUserModalProps> = (props) => {
  const {
    isOpend,
    setClose,
    userData,
  } = props;

  const {
    rolesOptions,
    groupsOptions,
    editUserForm,
    submitForm,
    isPendingEdit,
    isSuccessEdit,
  } = useEditUserModal();

  const { t } = useTranslation();

  // const [userRoleSeleted, setUserRoleSeleted] = useState<{ label: string, value: string }[]>([]);
  const [groupsSeleted, setGroupsSeleted] = useState<Option[]>([]);

  const onOpenChange = (isOpend: boolean) => {
    editUserForm.reset();
    setClose(isOpend);
  }

  useEffect(() => {
    if (userData) {
      editUserForm.setValue("id", userData.id);
      editUserForm.setValue("refId", userData.refId || '');
      editUserForm.setValue("roleIds", userData.roleIds as [string]);
      editUserForm.setValue("groupIds", userData.groupIds as [string]);

      // setUserRoleSeleted(rolesOptions.filter(role => (userData?.roleIds || []).includes(role.value)))
      setGroupsSeleted(groupsOptions.filter(group => (userData?.groupIds || []).includes(group.value)))
    }
  }, [userData])


  useEffect(() => {
    if (isSuccessEdit) {
      onOpenChange(false);
    }
  }, [isSuccessEdit])

  return (
    <Dialog open={isOpend} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t("user.modal.updateTitle")}</DialogTitle>
        </DialogHeader>
        <Form {...editUserForm}>
          <form
            onSubmit={editUserForm.handleSubmit(submitForm)}
            className="space-y-4"
          >
            {/* <FormField
              control={editUserForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">
                    Email
                    <span className="text-red-600"> *</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Email" {...field} disabled={true} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            /> */}
            <FormItem>
              <FormLabel className="text-black">
                {t('user.email')}
                {/* <span className="text-red-600"> *</span> */}
              </FormLabel>
              <FormControl>
                <Input
                  value={userData?.email || ''}
                  placeholder="Email"
                  disabled={true}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
            <FormField
              control={editUserForm.control}
              name="refId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">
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
              control={editUserForm.control}
              name="groupIds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">
                    {t("user.modal.group")}
                  </FormLabel>
                  <MultipleSelector
                    defaultOptions={groupsOptions}
                    onChange={(rolesObject) => {
                      field.onChange(rolesObject.map((role) => role.value));
                    }}
                    value={groupsSeleted}
                    placeholder={t("user.modal.selectGroup")}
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
            {/* <FormField
              control={editUserForm.control}
              name="roleIds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-black">
                    {t("user.modal.role")}
                    <span className="text-red-600"> *</span>
                  </FormLabel>
                  <MultipleSelector
                    defaultOptions={rolesOptions}
                    onChange={(rolesObject) => {
                      field.onChange(rolesObject.map((role) => role.value));
                    }}
                    value={userRoleSeleted}
                    placeholder={t("user.modal.selectRole")}
                    emptyIndicator={
                      <p className="text-center text-sm leading-10 text-gray-600 dark:text-gray-400">
                        {t("common.notFound")}
                      </p>
                    }
                    disabled={true}
                  />
                  <FormMessage />
                </FormItem>
              )}
            /> */}
            <div className="!mt-10 flex justify-end gap-2">
              <Button
                variant={"outline"}
                type="reset"
                onClick={() => setClose(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="submit"
                variant={"primary"}
                disabled={isPendingEdit}
              >
                {isPendingEdit && <Loader2 className="animate-spin" />}
                {t("common.update")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
