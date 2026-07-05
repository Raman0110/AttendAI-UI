import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { ModulePermission, ModulePermissionCreateRequest } from "@/types/modulePermission";

const axios = getAxiosInstance();

export const getModulePermissionsApi = async (): Promise<ApiResponse<ModulePermission[]>> => {
  const { data } = await axios.get<ApiResponse<ModulePermission[]>>(ENDPOINTS.MODULE_PERMISSIONS.BASE);
  return data;
};

export const getModulePermissionsByModuleApi = async (moduleId: string): Promise<ApiResponse<ModulePermission[]>> => {
  const { data } = await axios.get<ApiResponse<ModulePermission[]>>(ENDPOINTS.MODULE_PERMISSIONS.BY_MODULE(moduleId));
  return data;
};

export const getModulePermissionByIdApi = async (id: string): Promise<ApiResponse<ModulePermission>> => {
  const { data } = await axios.get<ApiResponse<ModulePermission>>(ENDPOINTS.MODULE_PERMISSIONS.BY_ID(id));
  return data;
};

export const createModulePermissionApi = async (payload: ModulePermissionCreateRequest): Promise<ApiResponse<ModulePermission>> => {
  const { data } = await axios.post<ApiResponse<ModulePermission>>(ENDPOINTS.MODULE_PERMISSIONS.BASE, payload);
  return data;
};

export const deleteModulePermissionApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.MODULE_PERMISSIONS.BY_ID(id));
  return data;
};
