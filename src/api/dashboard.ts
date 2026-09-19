import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { DashboardSummary, TeacherDashboardSummary, StudentDashboardSummary, AttendanceByDay, SubjectBreakdown, StudentRank, MLAtRisk, AdminOverview } from "@/types/dashboard";
import type { DashboardFilters } from "@/types/dashboard";

const axios = getAxiosInstance();

export const getDashboardSummaryApi = async (filters?: DashboardFilters): Promise<ApiResponse<DashboardSummary>> => {
  const { data } = await axios.get<ApiResponse<DashboardSummary>>(ENDPOINTS.DASHBOARD.SUMMARY, { params: filters });
  return data;
};

export const getTeacherDashboardSummaryApi = async (filters?: DashboardFilters): Promise<ApiResponse<TeacherDashboardSummary>> => {
  const { data } = await axios.get<ApiResponse<TeacherDashboardSummary>>(ENDPOINTS.DASHBOARD.TEACHER_SUMMARY, { params: filters });
  return data;
};

export const getStudentDashboardSummaryApi = async (filters?: Pick<DashboardFilters, "start_date" | "end_date">): Promise<ApiResponse<StudentDashboardSummary>> => {
  const { data } = await axios.get<ApiResponse<StudentDashboardSummary>>(ENDPOINTS.DASHBOARD.STUDENT_SUMMARY, { params: filters });
  return data;
};

export const exportDashboardApi = async (filters?: DashboardFilters & { format?: "csv" | "json" }): Promise<ApiResponse<{ csv?: string; json?: any }>> => {
  const { data } = await axios.get<ApiResponse<{ csv?: string; json?: any }>>(ENDPOINTS.DASHBOARD.EXPORT, { params: filters });
  return data;
};

export const exportDashboardBlobApi = async (filters?: DashboardFilters & { format?: "xlsx" | "pdf"; limit?: number; include_charts?: boolean }): Promise<Blob> => {
  const { data } = await axios.get(ENDPOINTS.DASHBOARD.EXPORT, { params: filters, responseType: "blob" });
  return data as Blob;
};

export const getMLAtRiskApi = async (filters?: DashboardFilters): Promise<ApiResponse<MLAtRisk[]>> => {
  const { data } = await axios.get<ApiResponse<MLAtRisk[]>>(ENDPOINTS.DASHBOARD.ML_AT_RISK, { params: filters });
  return data;
};

export const getAdminOverviewApi = async (): Promise<ApiResponse<AdminOverview>> => {
  const { data } = await axios.get<ApiResponse<AdminOverview>>(ENDPOINTS.DASHBOARD.ADMIN_OVERVIEW);
  return data;
};
