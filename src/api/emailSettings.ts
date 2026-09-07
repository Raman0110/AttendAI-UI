import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { EmailSetting, EmailSettingUpdateRequest, TestEmailRequest } from "@/types/emailSetting";

const axios = getAxiosInstance();

export const getEmailSettingsApi = async (): Promise<ApiResponse<EmailSetting>> => {
  const { data } = await axios.get<ApiResponse<EmailSetting>>(ENDPOINTS.EMAIL_SETTINGS.BASE);
  return data;
};

export const updateEmailSettingsApi = async (payload: EmailSettingUpdateRequest): Promise<ApiResponse<EmailSetting>> => {
  const { data } = await axios.put<ApiResponse<EmailSetting>>(ENDPOINTS.EMAIL_SETTINGS.BASE, payload);
  return data;
};

export const testEmailSettingsApi = async (payload: TestEmailRequest): Promise<ApiResponse<{ to_email: string; subject: string }>> => {
  const { data } = await axios.post<ApiResponse<{ to_email: string; subject: string }>>(ENDPOINTS.EMAIL_SETTINGS.TEST, payload);
  return data;
};