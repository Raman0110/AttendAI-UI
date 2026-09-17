import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "antd";
import { KeyRound } from "lucide-react";
import PageHeader from "@/components/atoms/common/PageHeader";
import FormField from "@/components/atoms/common/FormField";
import FormButton from "@/components/atoms/common/FormButton";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { changePasswordSchema } from "@/schemas/auth";
import { useChangePassword } from "@/hooks/queries/useAuth";
import type { z } from "zod";

type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

const ChangePasswordPage = () => {
  const changePassword = useChangePassword();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current_password: "", new_password: "", confirm_password: "" },
  });

  const onSubmit = async (data: ChangePasswordFormData) => {
    try {
      await changePassword.mutateAsync({
        current_password: data.current_password,
        new_password: data.new_password,
      });
      notifySuccess("Password changed successfully");
      reset();
    } catch (error) {
      notifyError(getErrorMessage(error));
    }
  };

  return (
    <div>
      <PageHeader title="Change Password" subtitle="Update your account password" />
      <div className="max-w-lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-surface rounded-2xl border border-border-main shadow-sm p-6">
          <FormField label="Current Password" error={errors.current_password?.message}>
            <Controller
              name="current_password"
              control={control}
              render={({ field }) => <Input.Password {...field} autoComplete="current-password" />}
            />
          </FormField>
          <FormField label="New Password" error={errors.new_password?.message}>
            <Controller
              name="new_password"
              control={control}
              render={({ field }) => <Input.Password {...field} autoComplete="new-password" />}
            />
          </FormField>
          <FormField label="Confirm New Password" error={errors.confirm_password?.message}>
            <Controller
              name="confirm_password"
              control={control}
              render={({ field }) => <Input.Password {...field} autoComplete="new-password" />}
            />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <FormButton type="submit" loading={isSubmitting} icon={<KeyRound size={16} />}>
              Change Password
            </FormButton>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordPage;