import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { FaceEncoding, FaceEncodingCreateRequest, FaceEncodingUpdateRequest } from "@/types/faceEncoding";

const axios = getAxiosInstance();

export const getFaceEncodingsByUserApi = async (userId: string): Promise<ApiResponse<FaceEncoding[]>> => {
  const { data } = await axios.get<ApiResponse<FaceEncoding[]>>(ENDPOINTS.FACE_ENCODINGS.BY_USER(userId));
  return data;
};

export const getFaceEncodingByIdApi = async (id: string): Promise<ApiResponse<FaceEncoding>> => {
  const { data } = await axios.get<ApiResponse<FaceEncoding>>(ENDPOINTS.FACE_ENCODINGS.BY_ID(id));
  return data;
};

export const createFaceEncodingApi = async (payload: FaceEncodingCreateRequest): Promise<ApiResponse<FaceEncoding>> => {
  const { data } = await axios.post<ApiResponse<FaceEncoding>>(ENDPOINTS.FACE_ENCODINGS.BASE, payload);
  return data;
};

export const updateFaceEncodingApi = async (id: string, payload: FaceEncodingUpdateRequest): Promise<ApiResponse<FaceEncoding>> => {
  const { data } = await axios.put<ApiResponse<FaceEncoding>>(ENDPOINTS.FACE_ENCODINGS.BY_ID(id), payload);
  return data;
};

export const deleteFaceEncodingApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.FACE_ENCODINGS.BY_ID(id));
  return data;
};

export const registerFaceFromImageApi = async (payload: { user_id: string; image_base64: string }): Promise<ApiResponse<FaceEncoding>> => {
  const { data } = await axios.post<ApiResponse<FaceEncoding>>(ENDPOINTS.FACE_ENCODINGS.REGISTER_FROM_IMAGE, payload);
  return data;
};
