import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input, InputNumber, Select } from "antd";
import { Save, Send, Mail } from "lucide-react";
import PageHeader from "@/components/atoms/common/PageHeader";
import FormField from "@/components/atoms/common/FormField";
import FormButton from "@/components/atoms/common/FormButton";
import Modal from "@/components/molecules/Modal";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import {
  useEmailSettings,
  useUpdateEmailSetting,
  useTestEmailSetting,
} from "@/hooks/queries/useEmailSettings";
import { emailSettingSchema } from "@/schemas/emailSetting";
import type { z } from "zod";
import type { EmailSettingUpdateRequest } from "@/types/emailSetting";

type EmailSettingFormData = z.infer<typeof emailSettingSchema>;

const PROVIDER_OPTIONS = [
  { label: "SMTP", value: "SMTP" },
  { label: "MailKit", value: "MailKit" },
  { label: "SendGrid", value: "SendGrid" },
  { label: "Amazon SES", value: "Amazon SES" },
  { label: "Other", value: "Other" },
];

const EmailSettingsPage = () => {
  const { data: settingsRes, isLoading } = useEmailSettings();
  const settings = settingsRes?.data;
  const hasPassword = !!settings?.password;

  const updateSetting = useUpdateEmailSetting();
  const testSetting = useTestEmailSetting();

  const [testOpen, setTestOpen] = useState(false);
  const [toEmail, setToEmail] = useState("");
  const [testSubject, setTestSubject] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<EmailSettingFormData>({
    resolver: zodResolver(emailSettingSchema),
    defaultValues: {
      provider: "SMTP",
      server: "",
      port: 587,
      sender_name: "",
      sender_email: "",
      username: "",
      password: "",
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        provider: settings.provider || "SMTP",
        server: settings.server || "",
        port: settings.port || 587,
        sender_name: settings.sender_name || "",
        sender_email: settings.sender_email || "",
        username: settings.username || "",
        password: "",
      });
      setToEmail(settings.sender_email || "");
    }
  }, [settings, reset]);

  const onSave = async (data: EmailSettingFormData) => {
    setIsSaving(true);
    try {
      const payload: EmailSettingUpdateRequest = {
        provider: data.provider,
        server: data.server,
        port: data.port,
        sender_name: data.sender_name,
        sender_email: data.sender_email,
        username: data.username,
        password: data.password || undefined,
      };
      await updateSetting.mutateAsync(payload);
      notifySuccess("Email settings saved");
      reset({ ...data, password: "" });
    } catch (error) {
      notifyError(getErrorMessage(error));
    }
    setIsSaving(false);
  };

  const handleSendTest = async () => {
    if (!toEmail.trim()) {
      notifyError("Recipient email is required");
      return;
    }
    setIsTesting(true);
    try {
      const values = getValues();
      await testSetting.mutateAsync({
        to_email: toEmail.trim(),
        subject: testSubject || "AttendAI Test Email",
        message: "This is a test email from AttendAI.",
        settings: values as EmailSettingUpdateRequest,
      });
      notifySuccess("Test email sent successfully");
      setTestOpen(false);
      setTestSubject("");
    } catch (error) {
      notifyError(getErrorMessage(error));
    }
    setIsTesting(false);
  };

  return (
    <div>
      <PageHeader title="Email Settings" subtitle="Configure the SMTP server used to send emails" />

      <div className="max-w-3xl">
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-border-main">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Mail size={18} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-text-main">SMTP Configuration</h2>
              <p className="text-xs text-text-muted">Powering outgoing emails for AttendAI</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSave)} className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Provider" error={errors.provider?.message}>
                <Controller name="provider" control={control} render={({ field }) => (
                  <Select style={{ width: "100%" }} placeholder="Select provider" options={PROVIDER_OPTIONS} {...field} />
                )} />
              </FormField>
              <FormField label="Port" error={errors.port?.message}>
                <Controller name="port" control={control} render={({ field }) => (
                  <InputNumber style={{ width: "100%" }} min={1} max={65535} placeholder="587" {...field} />
                )} />
              </FormField>
            </div>

            <FormField label="SMTP Server" error={errors.server?.message}>
              <Controller name="server" control={control} render={({ field }) => (
                <Input {...field} placeholder="smtp.gmail.com" />
              )} />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Sender Name" error={errors.sender_name?.message}>
                <Controller name="sender_name" control={control} render={({ field }) => (
                  <Input {...field} placeholder="AttendAI" />
                )} />
              </FormField>
              <FormField label="Sender Email" error={errors.sender_email?.message}>
                <Controller name="sender_email" control={control} render={({ field }) => (
                  <Input {...field} placeholder="no-reply@attendai.com" type="email" />
                )} />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="SMTP Username" error={errors.username?.message}>
                <Controller name="username" control={control} render={({ field }) => (
                  <Input {...field} placeholder="your-email@gmail.com" />
                )} />
              </FormField>
              <FormField label="SMTP Password" error={errors.password?.message}>
                <Controller name="password" control={control} render={({ field }) => (
                  <Input.Password {...field} autoComplete="new-password"
                    placeholder={hasPassword ? "Leave blank to keep current password" : "SMTP password or app password"} />
                )} />
              </FormField>
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-border-main">
              <FormButton variant="outline" onClick={() => { setToEmail(settings?.sender_email || ""); setTestOpen(true); }} icon={<Send size={16} />} disabled={isLoading || isSaving}>
                Send Test Email
              </FormButton>
              <FormButton type="submit" loading={isSaving} icon={<Save size={16} />}>
                Save Settings
              </FormButton>
            </div>
          </form>
        </div>
      </div>

      <Modal title="Send Test Email" open={testOpen} onClose={() => setTestOpen(false)} width={480}>
        <form
          onSubmit={(e) => { e.preventDefault(); handleSendTest(); }}
          className="space-y-4"
        >
          <FormField label="Recipient Email">
            <Input value={toEmail} onChange={(e) => setToEmail(e.target.value)} type="email" placeholder="recipient@example.com" />
          </FormField>
          <FormField label="Subject">
            <Input value={testSubject} onChange={(e) => setTestSubject(e.target.value)} placeholder="AttendAI Test Email" />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <FormButton variant="outline" onClick={() => setTestOpen(false)}>Cancel</FormButton>
            <FormButton type="submit" loading={isTesting} icon={<Send size={16} />}>Send Test Email</FormButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default EmailSettingsPage;