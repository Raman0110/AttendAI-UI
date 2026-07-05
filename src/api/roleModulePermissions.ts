import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { RoleModulePermission, RoleModulePermissionCreateRequest } from "@/types/roleModulePermission";

const axios = getAxiosInstance();

export const getRoleModulePermissionsByRoleApi = async (roleId: string): Promise<ApiResponse<RoleModulePermission[]>> => {
  const { data } = await axios.get<ApiResponse<RoleModulePermission[]>>(ENDPOINTS.ROLE_MODULE_PERMISSIONS.BY_ROLE(roleId));
  return data;
};

export const getRoleModulePermissionByIdApi = async (id: string): Promise<ApiResponse<RoleModulePermission>> => {
  const { data } = await axios.get<ApiResponse<RoleModulePermission>>(ENDPOINTS.ROLE_MODULE_PERMISSIONS.BY_ID(id));
  return data;
};

export const createRoleModulePermissionApi = async (payload: RoleModulePermissionCreateRequest): Promise<ApiResponse<RoleModulePermission>> => {
  const { data } = await axios.post<ApiResponse<RoleModulePermission>>(ENDPOINTS.ROLE_MODULE_PERMISSIONS.BASE, payload);
  return data;
};

export const deleteRoleModulePermissionApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.ROLE_MODULE_PERMISSIONS.BY_ID(id));
  return data;
};
