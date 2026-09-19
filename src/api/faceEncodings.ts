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

export const deleteFaceEncodingApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.FACE_ENCODINGS.BY_ID(id));
  return data;
};

export const registerFaceFromImageApi = async (payload: { user_id: string; image_base64: string; pose_label?: string }): Promise<ApiResponse<FaceEncoding>> => {
  const { data } = await axios.post<ApiResponse<FaceEncoding>>(ENDPOINTS.FACE_ENCODINGS.REGISTER_FROM_IMAGE, payload);
  return data;
};

export const getFaceGuidanceApi = async (payload: { image_base64: string; expected_pose?: string }): Promise<ApiResponse<{ pose_label: string; guidance: string; yaw: number; pitch: number; roll: number; det_score: number; box: number[] | null; quality_pass: boolean }>> => {
  const { data } = await axios.post<ApiResponse<{ pose_label: string; guidance: string; yaw: number; pitch: number; roll: number; det_score: number; box: number[] | null; quality_pass: boolean }>>(ENDPOINTS.FACE_ENCODINGS.GUIDANCE, payload);
  return data;
};
