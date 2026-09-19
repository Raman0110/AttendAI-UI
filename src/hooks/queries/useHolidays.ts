import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getHolidaysApi,
  createHolidayApi,
  deleteHolidayApi,
} from "@/api/holidays";

export const holidaysKeys = {
  all: ["holidays"] as const,
  list: (params?: { program_id?: string; start_date?: string; end_date?: string; year?: number; skip?: number; limit?: number }) =>
    ["holidays", "list", params?.program_id ?? "all", params?.year ?? 0, params?.skip ?? 0, params?.limit ?? 10] as const,
};

export function useHolidays(params?: { program_id?: string; start_date?: string; end_date?: string; year?: number; skip?: number; limit?: number }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: holidaysKeys.list(params), queryFn: () => getHolidaysApi(params) , enabled: isAuth });
}

export function useCreateHoliday() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createHolidayApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: holidaysKeys.all }),
  });
}

export function useDeleteHoliday() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteHolidayApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: holidaysKeys.all }),
  });
}