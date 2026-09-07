import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getEmailTemplatesApi,
  createEmailTemplateApi,
  updateEmailTemplateApi,
  deleteEmailTemplateApi,
  sendEmailTemplateApi,
} from "@/api/emailTemplates";
import type { EmailTemplateRequest, SendEmailRequest } from "@/types/emailTemplate";

export const emailTemplateKeys = {
  all: ["email-templates"] as const,
};

export function useEmailTemplates(templateType?: string) {
  return useQuery({
    queryKey: [...emailTemplateKeys.all, templateType],
    queryFn: () => getEmailTemplatesApi(templateType),
    enabled: true,
  });
}

export function useCreateEmailTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: EmailTemplateRequest) => createEmailTemplateApi(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: emailTemplateKeys.all }),
  });
}

export function useUpdateEmailTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<EmailTemplateRequest> }) =>
      updateEmailTemplateApi(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: emailTemplateKeys.all }),
  });
}

export function useDeleteEmailTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteEmailTemplateApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: emailTemplateKeys.all }),
  });
}

export function useSendEmailTemplate() {
  return useMutation({
    mutationFn: (payload: SendEmailRequest) => sendEmailTemplateApi(payload),
  });
}