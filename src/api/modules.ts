import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { AuthModule, ModuleCreateRequest, ModuleUpdateRequest } from "@/types/module";

const axios = getAxiosInstance();

export const getModulesApi = async (): Promise<ApiResponse<AuthModule[]>> => {
  const { data } = await axios.get<ApiResponse<AuthModule[]>>(ENDPOINTS.MODULES.BASE);
  return data;
};

export const getModuleByIdApi = async (id: string): Promise<ApiResponse<AuthModule>> => {
  const { data } = await axios.get<ApiResponse<AuthModule>>(ENDPOINTS.MODULES.BY_ID(id));
  return data;
};

export const createModuleApi = async (payload: ModuleCreateRequest): Promise<ApiResponse<AuthModule>> => {
  const { data } = await axios.post<ApiResponse<AuthModule>>(ENDPOINTS.MODULES.BASE, payload);
  return data;
};

export const updateModuleApi = async (id: string, payload: ModuleUpdateRequest): Promise<ApiResponse<AuthModule>> => {
  const { data } = await axios.put<ApiResponse<AuthModule>>(ENDPOINTS.MODULES.BY_ID(id), payload);
  return data;
};

export const deleteModuleApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.MODULES.BY_ID(id));
  return data;
};
