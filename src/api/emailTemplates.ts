import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type {
  EmailTemplate,
  EmailTemplateRequest,
  SendEmailRequest,
  SendEmailResult,
} from "@/types/emailTemplate";

const axios = getAxiosInstance();

export const getEmailTemplatesApi = async (templateType?: string): Promise<ApiResponse<EmailTemplate[]>> => {
  const { data } = await axios.get<ApiResponse<EmailTemplate[]>>(ENDPOINTS.EMAIL_TEMPLATES.BASE, {
    params: templateType ? { template_type: templateType } : undefined,
  });
  return data;
};

export const getEmailTemplateByIdApi = async (id: string): Promise<ApiResponse<EmailTemplate>> => {
  const { data } = await axios.get<ApiResponse<EmailTemplate>>(ENDPOINTS.EMAIL_TEMPLATES.BY_ID(id));
  return data;
};

export const createEmailTemplateApi = async (payload: EmailTemplateRequest): Promise<ApiResponse<EmailTemplate>> => {
  const { data } = await axios.post<ApiResponse<EmailTemplate>>(ENDPOINTS.EMAIL_TEMPLATES.BASE, payload);
  return data;
};

export const updateEmailTemplateApi = async (id: string, payload: Partial<EmailTemplateRequest>): Promise<ApiResponse<EmailTemplate>> => {
  const { data } = await axios.put<ApiResponse<EmailTemplate>>(ENDPOINTS.EMAIL_TEMPLATES.BY_ID(id), payload);
  return data;
};

export const deleteEmailTemplateApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.EMAIL_TEMPLATES.BY_ID(id));
  return data;
};

export const sendEmailTemplateApi = async (payload: SendEmailRequest): Promise<ApiResponse<SendEmailResult>> => {
  const { data } = await axios.post<ApiResponse<SendEmailResult>>(ENDPOINTS.EMAIL_TEMPLATES.SEND, payload);
  return data;
};