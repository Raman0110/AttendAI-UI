import type { AxiosError } from "axios";

export const getApiError = (error: AxiosError<{ message?: string; data?: { message?: string } }>): string => {
  const fallback = "An unexpected error occurred";
  if (!error.response?.data) return fallback;
  const { data } = error.response.data;
  if (data?.message) return data.message;
  if (error.response.data.message) return error.response.data.message;
  return error.message || fallback;
};
