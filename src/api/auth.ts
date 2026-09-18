import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { LoginRequest, RegisterRequest, TokenResponse, UserProfile } from "@/types/auth";

const axios = getAxiosInstance();

export const loginApi = async (payload: LoginRequest): Promise<ApiResponse<TokenResponse>> => {
  const { data } = await axios.post<ApiResponse<TokenResponse>>(ENDPOINTS.AUTH.LOGIN, payload);
  return data;
};

export const faceLoginApi = async (payload: { image_base64: string }): Promise<ApiResponse<TokenResponse>> => {
  const { data } = await axios.post<ApiResponse<TokenResponse>>(ENDPOINTS.AUTH.FACE_LOGIN, payload);
  return data;
};

export const registerApi = async (payload: RegisterRequest): Promise<ApiResponse<UserProfile>> => {
  const { data } = await axios.post<ApiResponse<UserProfile>>(ENDPOINTS.AUTH.REGISTER, payload);
  return data;
};

export const getProfileApi = async (): Promise<ApiResponse<UserProfile>> => {
  const { data } = await axios.get<ApiResponse<UserProfile>>(ENDPOINTS.AUTH.ME);
  return data;
};

export const changePasswordApi = async (payload: {
  current_password: string;
  new_password: string;
}): Promise<ApiResponse<null>> => {
  const { data } = await axios.post<ApiResponse<null>>(ENDPOINTS.AUTH.CHANGE_PASSWORD, payload);
  return data;
};
