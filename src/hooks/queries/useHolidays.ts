import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getHolidaysApi,
  getHolidayCalendarApi,
  createHolidayApi,
  updateHolidayApi,
  deleteHolidayApi,
} from "@/api/holidays";

export const holidaysKeys = {
  all: ["holidays"] as const,
  list: (params?: Record<string, unknown>) => ["holidays", "list", params] as const,
  calendar: (year: number, program_id?: string) => ["holidays", "calendar", year, program_id ?? "all"] as const,
};

export function useHolidays(params?: { program_id?: string; start_date?: string; end_date?: string; year?: number; skip?: number; limit?: number }) {
  return useQuery({ queryKey: holidaysKeys.list(params as any), queryFn: () => getHolidaysApi(params) });
}

export function useHolidayCalendar(year: number, program_id?: string) {
  return useQuery({ queryKey: holidaysKeys.calendar(year, program_id), queryFn: () => getHolidayCalendarApi({ year, program_id }), enabled: !!year });
}

export function useCreateHoliday() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createHolidayApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: holidaysKeys.all }),
  });
}

export function useUpdateHoliday() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Parameters<typeof updateHolidayApi>[1]) => updateHolidayApi(id, data as any),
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
