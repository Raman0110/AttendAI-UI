import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";

const axios = getAxiosInstance();

export const createLeaveApi = async (payload: { subject_ids: string[]; start_date: string; end_date: string; leave_type: string; reason?: string }) => {
  const { data } = await axios.post<ApiResponse<any>>(ENDPOINTS.LEAVE.BASE, payload);
  return data;
};
export const getMyLeavesApi = async () => {
  const { data } = await axios.get<ApiResponse<any[]>>(ENDPOINTS.LEAVE.MY);
  return data;
};
export const getPendingLeavesApi = async () => {
  const { data } = await axios.get<ApiResponse<any[]>>(ENDPOINTS.LEAVE.PENDING);
  return data;
};
export const reviewLeaveApi = async (id: string, status: "approved" | "rejected", remarks?: string) => {
  const { data } = await axios.put<ApiResponse<any>>(ENDPOINTS.LEAVE.REVIEW(id), { status, remarks });
  return data;
};
export const getLeaveHistoryApi = async (params?: { status?: string; skip?: number; limit?: number }) => {
  const { data } = await axios.get<ApiResponse<any[]>>(ENDPOINTS.LEAVE.HISTORY, { params });
  return data;
};
