import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getEmailSettingsApi,
  updateEmailSettingsApi,
  testEmailSettingsApi,
} from "@/api/emailSettings";

export const emailSettingsKeys = {
  all: ["email-settings"] as const,
};

export function useEmailSettings() {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: emailSettingsKeys.all, queryFn: getEmailSettingsApi , enabled: isAuth });
}

export function useUpdateEmailSetting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateEmailSettingsApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: emailSettingsKeys.all }),
  });
}

export function useTestEmailSetting() {
  return useMutation({
    mutationFn: testEmailSettingsApi,
  });
}