import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { SendNoticeRequest } from "@/types/notice";
import type { SendEmailResult } from "@/types/emailTemplate";

const axios = getAxiosInstance();

export const sendNoticeApi = async (payload: SendNoticeRequest): Promise<ApiResponse<SendEmailResult>> => {
  const { data } = await axios.post<ApiResponse<SendEmailResult>>(ENDPOINTS.NOTICES.SEND, payload, { timeout: 90000 });
  return data;
};