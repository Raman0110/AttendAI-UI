import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { Role, RoleCreateRequest, RoleUpdateRequest } from "@/types/role";

const axios = getAxiosInstance();

export const getRolesApi = async (params?: { search?: string; skip?: number; limit?: number }): Promise<ApiResponse<Role[]>> => {
  const { data } = await axios.get<ApiResponse<Role[]>>(ENDPOINTS.ROLES.BASE, { params });
  return data;
};

export const getRolesCountApi = async (search?: string): Promise<ApiResponse<number>> => {
  const { data } = await axios.get<ApiResponse<number>>(ENDPOINTS.ROLES.COUNT, {
    params: search ? { search } : {},
  });
  return data;
};

export const getRoleByIdApi = async (id: string): Promise<ApiResponse<Role>> => {
  const { data } = await axios.get<ApiResponse<Role>>(ENDPOINTS.ROLES.BY_ID(id));
  return data;
};

export const createRoleApi = async (payload: RoleCreateRequest): Promise<ApiResponse<Role>> => {
  const { data } = await axios.post<ApiResponse<Role>>(ENDPOINTS.ROLES.BASE, payload);
  return data;
};

export const updateRoleApi = async (id: string, payload: RoleUpdateRequest): Promise<ApiResponse<Role>> => {
  const { data } = await axios.put<ApiResponse<Role>>(ENDPOINTS.ROLES.BY_ID(id), payload);
  return data;
};

export const deleteRoleApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.ROLES.BY_ID(id));
  return data;
};
