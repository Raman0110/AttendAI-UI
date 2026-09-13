import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { User, UserUpdateRequest, UserRole } from "@/types/user";

const axios = getAxiosInstance();

export const getUsersApi = async (params?: { search?: string; skip?: number; limit?: number }): Promise<ApiResponse<User[]>> => {
  const { data } = await axios.get<ApiResponse<User[]>>(ENDPOINTS.USERS.BASE, {
    params: { skip: 0, limit: 10, ...params },
  });
  return data;
};

export const getUsersCountApi = async (search?: string): Promise<ApiResponse<number>> => {
  const { data } = await axios.get<ApiResponse<number>>(ENDPOINTS.USERS.COUNT, {
    params: search ? { search } : {},
  });
  return data;
};

export const getUserByIdApi = async (id: string): Promise<ApiResponse<User>> => {
  const { data } = await axios.get<ApiResponse<User>>(ENDPOINTS.USERS.BY_ID(id));
  return data;
};

export const updateUserApi = async (id: string, payload: UserUpdateRequest): Promise<ApiResponse<User>> => {
  const { data } = await axios.put<ApiResponse<User>>(ENDPOINTS.USERS.BY_ID(id), payload);
  return data;
};

export const deleteUserApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.USERS.BY_ID(id));
  return data;
};

export const getUserRolesApi = async (userId: string): Promise<ApiResponse<UserRole[]>> => {
  const { data } = await axios.get<ApiResponse<UserRole[]>>(ENDPOINTS.USERS.ROLES(userId));
  return data;
};

export const assignRoleApi = async (userId: string, roleName: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.post<ApiResponse<null>>(ENDPOINTS.USERS.ROLES(userId), { name: roleName });
  return data;
};

export const removeRoleApi = async (userId: string, roleId: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.USERS.REMOVE_ROLE(userId, roleId));
  return data;
};
