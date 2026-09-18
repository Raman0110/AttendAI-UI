import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { AuditLog } from "@/types/auditLog";

const axios = getAxiosInstance();

export const getAuditLogsApi = async (params?: { actor_id?: string; action?: string; entity_type?: string; start_date?: string; end_date?: string; search?: string; skip?: number; limit?: number }): Promise<ApiResponse<AuditLog[]>> => {
  const { data } = await axios.get<ApiResponse<AuditLog[]>>(ENDPOINTS.AUDIT_LOGS.BASE, { params });
  return data;
};

export const getAuditLogByIdApi = async (id: string): Promise<ApiResponse<AuditLog>> => {
  const { data } = await axios.get<ApiResponse<AuditLog>>(ENDPOINTS.AUDIT_LOGS.BY_ID(id));
  return data;
};

export const exportAuditLogsApi = async (params?: { actor_id?: string; action?: string; entity_type?: string; start_date?: string; end_date?: string; search?: string; limit?: number }): Promise<Blob> => {
  const { data } = await axios.get(ENDPOINTS.AUDIT_LOGS.EXPORT, { params, responseType: "blob" });
  return data as Blob;
};
