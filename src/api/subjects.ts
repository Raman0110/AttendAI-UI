import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { Subject, SubjectCreateRequest, SubjectUpdateRequest } from "@/types/attendance";

const axios = getAxiosInstance();

export const getSubjectsApi = async (params?: { search?: string; skip?: number; limit?: number }): Promise<ApiResponse<Subject[]>> => {
  const { data } = await axios.get<ApiResponse<Subject[]>>(ENDPOINTS.SUBJECTS.BASE, { params: { skip: 0, limit: 10, ...params } });
  return data;
};

export const getSubjectsCountApi = async (search?: string): Promise<ApiResponse<number>> => {
  const { data } = await axios.get<ApiResponse<number>>(ENDPOINTS.SUBJECTS.COUNT, {
    params: search ? { search } : {},
  });
  return data;
};

export const getSubjectByIdApi = async (id: string): Promise<ApiResponse<Subject>> => {
  const { data } = await axios.get<ApiResponse<Subject>>(ENDPOINTS.SUBJECTS.BY_ID(id));
  return data;
};

export const createSubjectApi = async (payload: SubjectCreateRequest): Promise<ApiResponse<Subject>> => {
  const { data } = await axios.post<ApiResponse<Subject>>(ENDPOINTS.SUBJECTS.BASE, payload);
  return data;
};

export const updateSubjectApi = async (id: string, payload: SubjectUpdateRequest): Promise<ApiResponse<Subject>> => {
  const { data } = await axios.put<ApiResponse<Subject>>(ENDPOINTS.SUBJECTS.BY_ID(id), payload);
  return data;
};

export const deleteSubjectApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.SUBJECTS.BY_ID(id));
  return data;
};
