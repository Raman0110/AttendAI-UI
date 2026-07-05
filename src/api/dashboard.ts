import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { DashboardSummary, TeacherDashboardSummary, StudentDashboardSummary } from "@/types/dashboard";

const axios = getAxiosInstance();

export const getDashboardSummaryApi = async (): Promise<ApiResponse<DashboardSummary>> => {
  const { data } = await axios.get<ApiResponse<DashboardSummary>>(ENDPOINTS.DASHBOARD.SUMMARY);
  return data;
};

export const getTeacherDashboardSummaryApi = async (): Promise<ApiResponse<TeacherDashboardSummary>> => {
  const { data } = await axios.get<ApiResponse<TeacherDashboardSummary>>(ENDPOINTS.DASHBOARD.TEACHER_SUMMARY);
  return data;
};

export const getStudentDashboardSummaryApi = async (): Promise<ApiResponse<StudentDashboardSummary>> => {
  const { data } = await axios.get<ApiResponse<StudentDashboardSummary>>(ENDPOINTS.DASHBOARD.STUDENT_SUMMARY);
  return data;
};
