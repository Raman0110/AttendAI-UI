import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { AttendanceRecord, AttendanceCreateRequest, AttendanceUpdateRequest, ScanBatchResponse, ScanBatchImagesRequest, ScanBatchRequest, AttendanceSummary } from "@/types/attendance";

const axios = getAxiosInstance();

export const getAttendanceByUserApi = async (userId: string): Promise<ApiResponse<AttendanceRecord[]>> => {
  const { data } = await axios.get<ApiResponse<AttendanceRecord[]>>(ENDPOINTS.ATTENDANCE.BY_USER(userId));
  return data;
};

export const getAttendanceByDateApi = async (date: string, programId?: string, semesterId?: string, subjectId?: string): Promise<ApiResponse<AttendanceRecord[]>> => {
  const params: Record<string, string> = { date };
  if (programId) params.program_id = programId;
  if (semesterId) params.semester_id = semesterId;
  if (subjectId) params.subject_id = subjectId;
  const { data } = await axios.get<ApiResponse<AttendanceRecord[]>>(ENDPOINTS.ATTENDANCE.BY_DATE, { params });
  return data;
};

export const getAttendanceByRangeApi = async (startDate: string, endDate: string): Promise<ApiResponse<AttendanceRecord[]>> => {
  const { data } = await axios.get<ApiResponse<AttendanceRecord[]>>(ENDPOINTS.ATTENDANCE.BY_RANGE, {
    params: { start_date: startDate, end_date: endDate },
  });
  return data;
};

export const getAttendanceByIdApi = async (id: string): Promise<ApiResponse<AttendanceRecord>> => {
  const { data } = await axios.get<ApiResponse<AttendanceRecord>>(ENDPOINTS.ATTENDANCE.BY_ID(id));
  return data;
};

export const markAttendanceApi = async (payload: AttendanceCreateRequest): Promise<ApiResponse<AttendanceRecord>> => {
  const { data } = await axios.post<ApiResponse<AttendanceRecord>>(ENDPOINTS.ATTENDANCE.MARK, payload);
  return data;
};

export const scanFaceAttendanceApi = async (encoding: number[], subjectId: string): Promise<ApiResponse<AttendanceRecord>> => {
  const { data } = await axios.post<ApiResponse<AttendanceRecord>>(ENDPOINTS.ATTENDANCE.SCAN, { encoding, subject_id: subjectId });
  return data;
};

export const scanBatchAttendanceApi = async (payload: ScanBatchRequest): Promise<ApiResponse<ScanBatchResponse>> => {
  const { data } = await axios.post<ApiResponse<ScanBatchResponse>>(ENDPOINTS.ATTENDANCE.SCAN_BATCH, payload);
  return data;
};

export const scanBatchImagesApi = async (payload: ScanBatchImagesRequest): Promise<ApiResponse<ScanBatchResponse>> => {
  const { data } = await axios.post<ApiResponse<ScanBatchResponse>>(ENDPOINTS.ATTENDANCE.SCAN_BATCH_IMAGES, payload);
  return data;
};

export const createAttendanceApi = async (payload: AttendanceCreateRequest): Promise<ApiResponse<AttendanceRecord>> => {
  const { data } = await axios.post<ApiResponse<AttendanceRecord>>(ENDPOINTS.ATTENDANCE.BASE, payload);
  return data;
};

export const updateAttendanceApi = async (id: string, payload: AttendanceUpdateRequest): Promise<ApiResponse<AttendanceRecord>> => {
  const { data } = await axios.put<ApiResponse<AttendanceRecord>>(ENDPOINTS.ATTENDANCE.BY_ID(id), payload);
  return data;
};

export const deleteAttendanceApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.ATTENDANCE.BY_ID(id));
  return data;
};

export const getAttendanceSummaryApi = async (
  programId: string, semesterId: string, subjectId: string, startDate: string, endDate: string,
): Promise<ApiResponse<AttendanceSummary>> => {
  const { data } = await axios.get<ApiResponse<AttendanceSummary>>(ENDPOINTS.ATTENDANCE.SUMMARY, {
    params: { program_id: programId, semester_id: semesterId, subject_id: subjectId, start_date: startDate, end_date: endDate },
  });
  return data;
};

export const getMyAttendanceApi = async (params?: { start_date?: string; end_date?: string; subject_id?: string; status?: string; skip?: number; limit?: number }): Promise<ApiResponse<AttendanceRecord[]>> => {
  const { data } = await axios.get<ApiResponse<AttendanceRecord[]>>(ENDPOINTS.ATTENDANCE.MY, { params });
  return data;
};
