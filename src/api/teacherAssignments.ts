import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { TeacherAssignment, TeacherAssignmentCreateRequest } from "@/types/teacherAssignment";

const axios = getAxiosInstance();

export const getTeacherAssignmentsApi = async (userId: string): Promise<ApiResponse<TeacherAssignment[]>> => {
  const { data } = await axios.get<ApiResponse<TeacherAssignment[]>>(ENDPOINTS.TEACHER_ASSIGNMENTS.BY_TEACHER(userId));
  return data;
};

export const assignTeacherApi = async (userId: string, payload: TeacherAssignmentCreateRequest): Promise<ApiResponse<TeacherAssignment>> => {
  const { data } = await axios.post<ApiResponse<TeacherAssignment>>(ENDPOINTS.TEACHER_ASSIGNMENTS.BY_TEACHER(userId), payload);
  return data;
};

export const bulkAssignTeacherApi = async (userId: string, payload: { program_id: string; semester_id: string; subject_id: string }[]): Promise<ApiResponse<TeacherAssignment[]>> => {
  const { data } = await axios.post<ApiResponse<TeacherAssignment[]>>(ENDPOINTS.TEACHER_ASSIGNMENTS.BULK(userId), payload);
  return data;
};

export const unassignTeacherApi = async (userId: string, assignmentId: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.TEACHER_ASSIGNMENTS.BY_ID(userId, assignmentId));
  return data;
};

export const clearTeacherAssignmentsApi = async (userId: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.TEACHER_ASSIGNMENTS.BY_TEACHER(userId));
  return data;
};
