import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { Notification } from "@/types/notification";

const axios = getAxiosInstance();

export const getMyNotificationsApi = async (params?: { unread_only?: boolean; limit?: number; skip?: number }): Promise<ApiResponse<Notification[]>> => {
  const { data } = await axios.get<ApiResponse<Notification[]>>(ENDPOINTS.NOTIFICATIONS.MY, { params });
  return data;
};

export const getUnreadCountApi = async (): Promise<ApiResponse<{ count: number }>> => {
  const { data } = await axios.get<ApiResponse<{ count: number }>>(ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT);
  return data;
};

export const markReadApi = async (id: string): Promise<ApiResponse<Notification>> => {
  const { data } = await axios.put<ApiResponse<Notification>>(ENDPOINTS.NOTIFICATIONS.MARK_READ(id));
  return data;
};

export const markAllReadApi = async (): Promise<ApiResponse<{ updated: number }>> => {
  const { data } = await axios.post<ApiResponse<{ updated: number }>>(ENDPOINTS.NOTIFICATIONS.READ_ALL);
  return data;
};
