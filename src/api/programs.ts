import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { Program, ProgramCreateRequest, ProgramUpdateRequest } from "@/types/program";

const axios = getAxiosInstance();

export const getProgramsApi = async (params?: { search?: string; skip?: number; limit?: number }): Promise<ApiResponse<Program[]>> => {
  const { data } = await axios.get<ApiResponse<Program[]>>(ENDPOINTS.PROGRAMS.BASE, {
    params: { skip: 0, limit: 10, ...params },
  });
  return data;
};

export const getProgramsCountApi = async (search?: string): Promise<ApiResponse<number>> => {
  const { data } = await axios.get<ApiResponse<number>>(ENDPOINTS.PROGRAMS.COUNT, {
    params: search ? { search } : {},
  });
  return data;
};

export const getActiveProgramsApi = async (): Promise<ApiResponse<Program[]>> => {
  const { data } = await axios.get<ApiResponse<Program[]>>(ENDPOINTS.PROGRAMS.ACTIVE);
  return data;
};

export const getProgramByIdApi = async (id: string): Promise<ApiResponse<Program>> => {
  const { data } = await axios.get<ApiResponse<Program>>(ENDPOINTS.PROGRAMS.BY_ID(id));
  return data;
};

export const createProgramApi = async (payload: ProgramCreateRequest): Promise<ApiResponse<Program>> => {
  const { data } = await axios.post<ApiResponse<Program>>(ENDPOINTS.PROGRAMS.BASE, payload);
  return data;
};

export const updateProgramApi = async (id: string, payload: ProgramUpdateRequest): Promise<ApiResponse<Program>> => {
  const { data } = await axios.put<ApiResponse<Program>>(ENDPOINTS.PROGRAMS.BY_ID(id), payload);
  return data;
};

export const deleteProgramApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.PROGRAMS.BY_ID(id));
  return data;
};
