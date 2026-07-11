import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { ClassSession } from "@/types/attendance";

const axios = getAxiosInstance();

export interface ClassSessionCreateRequest {
  program_id: string;
  semester_id: string;
  date: string;
  topic?: string | null;
}

export interface StartSessionRequest {
  program_id: string;
  semester_id: string;
  subject_id: string;
}

export const getClassSessionsApi = async (
  programId: string, semesterId: string, startDate: string, endDate: string,
): Promise<ApiResponse<ClassSession[]>> => {
  const { data } = await axios.get<ApiResponse<ClassSession[]>>(ENDPOINTS.CLASS_SESSIONS.BASE, {
    params: { program_id: programId, semester_id: semesterId, start_date: startDate, end_date: endDate },
  });
  return data;
};

export const createClassSessionApi = async (payload: ClassSessionCreateRequest): Promise<ApiResponse<ClassSession>> => {
  const { data } = await axios.post<ApiResponse<ClassSession>>(ENDPOINTS.CLASS_SESSIONS.BASE, payload);
  return data;
};

export const startSessionApi = async (payload: StartSessionRequest): Promise<ApiResponse<ClassSession>> => {
  const { data } = await axios.post<ApiResponse<ClassSession>>(`${ENDPOINTS.CLASS_SESSIONS.BASE}/start`, payload);
  return data;
};

export const endSessionApi = async (sessionId: string): Promise<ApiResponse<ClassSession>> => {
  const { data } = await axios.post<ApiResponse<ClassSession>>(`${ENDPOINTS.CLASS_SESSIONS.BY_ID(sessionId)}/end`);
  return data;
};

export const deleteClassSessionApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.CLASS_SESSIONS.BY_ID(id));
  return data;
};
