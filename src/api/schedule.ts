import { getAxiosInstance } from "./axios/AxiosInstance";
import type { ApiResponse } from "@/types";
import type { ScheduleSlot, ScheduleSlotCreateRequest } from "@/types/schedule";

const axios = getAxiosInstance();

export const getScheduleApi = async (
  programId: string,
  semesterId: string
): Promise<ApiResponse<ScheduleSlot[]>> => {
  const { data } = await axios.get<ApiResponse<ScheduleSlot[]>>("/schedule", {
    params: { program_id: programId, semester_id: semesterId },
  });
  return data;
};

export const getMyScheduleApi = async (): Promise<ApiResponse<ScheduleSlot[]>> => {
  const { data } = await axios.get<ApiResponse<ScheduleSlot[]>>("/schedule/my");
  return data;
};

export const createScheduleSlotApi = async (
  payload: ScheduleSlotCreateRequest
): Promise<ApiResponse<ScheduleSlot>> => {
  const { data } = await axios.post<ApiResponse<ScheduleSlot>>("/schedule", payload);
  return data;
};

export const updateScheduleSlotApi = async (
  id: string,
  payload: Partial<ScheduleSlotCreateRequest>
): Promise<ApiResponse<ScheduleSlot>> => {
  const { data } = await axios.put<ApiResponse<ScheduleSlot>>(`/schedule/${id}`, payload);
  return data;
};

export const deleteScheduleSlotApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(`/schedule/${id}`);
  return data;
};
