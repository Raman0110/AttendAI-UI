import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { Semester, SemesterCreateRequest, SemesterUpdateRequest } from "@/types/semester";

const axios = getAxiosInstance();

export const getSemestersApi = async (skip = 0, limit = 100): Promise<ApiResponse<Semester[]>> => {
  const { data } = await axios.get<ApiResponse<Semester[]>>(ENDPOINTS.SEMESTERS.BASE, {
    params: { skip, limit },
  });
  return data;
};

export const getActiveSemestersApi = async (): Promise<ApiResponse<Semester[]>> => {
  const { data } = await axios.get<ApiResponse<Semester[]>>(ENDPOINTS.SEMESTERS.ACTIVE);
  return data;
};

export const getSemesterByIdApi = async (id: string): Promise<ApiResponse<Semester>> => {
  const { data } = await axios.get<ApiResponse<Semester>>(ENDPOINTS.SEMESTERS.BY_ID(id));
  return data;
};

export const createSemesterApi = async (payload: SemesterCreateRequest): Promise<ApiResponse<Semester>> => {
  const { data } = await axios.post<ApiResponse<Semester>>(ENDPOINTS.SEMESTERS.BASE, payload);
  return data;
};

export const updateSemesterApi = async (id: string, payload: SemesterUpdateRequest): Promise<ApiResponse<Semester>> => {
  const { data } = await axios.put<ApiResponse<Semester>>(ENDPOINTS.SEMESTERS.BY_ID(id), payload);
  return data;
};

export const deleteSemesterApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.SEMESTERS.BY_ID(id));
  return data;
};
