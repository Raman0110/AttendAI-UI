import { getAxiosInstance } from "./axios/AxiosInstance";
import { ENDPOINTS } from "@/constants/apiEndPoints";
import type { ApiResponse } from "@/types";
import type { Holiday, HolidayCreateRequest, HolidayUpdateRequest } from "@/types/holiday";

const axios = getAxiosInstance();

export const getHolidaysApi = async (params?: { program_id?: string; start_date?: string; end_date?: string; year?: number; skip?: number; limit?: number }): Promise<ApiResponse<Holiday[]>> => {
  const { data } = await axios.get<ApiResponse<Holiday[]>>(ENDPOINTS.HOLIDAYS.BASE, { params });
  return data;
};

export const getHolidayCalendarApi = async (params: { year: number; program_id?: string }): Promise<ApiResponse<Record<string, Holiday[]>>> => {
  const { data } = await axios.get<ApiResponse<Record<string, Holiday[]>>>(ENDPOINTS.HOLIDAYS.CALENDAR, { params });
  return data;
};

export const getHolidayByIdApi = async (id: string): Promise<ApiResponse<Holiday>> => {
  const { data } = await axios.get<ApiResponse<Holiday>>(ENDPOINTS.HOLIDAYS.BY_ID(id));
  return data;
};

export const createHolidayApi = async (payload: HolidayCreateRequest): Promise<ApiResponse<Holiday>> => {
  const { data } = await axios.post<ApiResponse<Holiday>>(ENDPOINTS.HOLIDAYS.BASE, payload);
  return data;
};

export const updateHolidayApi = async (id: string, payload: HolidayUpdateRequest): Promise<ApiResponse<Holiday>> => {
  const { data } = await axios.put<ApiResponse<Holiday>>(ENDPOINTS.HOLIDAYS.BY_ID(id), payload);
  return data;
};

export const deleteHolidayApi = async (id: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(ENDPOINTS.HOLIDAYS.BY_ID(id));
  return data;
};
