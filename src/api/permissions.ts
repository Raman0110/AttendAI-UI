import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { Permission, PermissionCreateRequest, PermissionUpdateRequest } from "@/types/permission";

const axios = getAxiosInstance();

export const getPermissionsApi = async (): Promise<ApiResponse<Permission[]>> => {
  const { data } = await axios.get<ApiResponse<Permission[]>>(ENDPOINTS.PERMISSIONS.BASE);
  return data;
};

export const getPermissionByIdApi = async (id: string): Promise<ApiResponse<Permission>> => {
  const { data } = await axios.get<ApiResponse<Permission>>(ENDPOINTS.PERMISSIONS.BY_ID(id));
  return data;
};

export const createPermissionApi = async (payload: PermissionCreateRequest): Promise<ApiResponse<Permission>> => {
  const { data } = await axios.post<ApiResponse<Permission>>(ENDPOINTS.PERMISSIONS.BASE, payload);
  return data;
};

export const updatePermissionApi = async (id: string, payload: PermissionUpdateRequest): Promise<ApiResponse<Permission>> => {
  const { data } = await axios.put<ApiResponse<Permission>>(ENDPOINTS.PERMISSIONS.BY_ID(id), payload);
  return data;
};

export const deletePermissionApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.PERMISSIONS.BY_ID(id));
  return data;
};
