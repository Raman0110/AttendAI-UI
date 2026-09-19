import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getAttendanceByDateApi,
  getAttendanceByRangeApi,
  getAttendanceByIdApi,
  markAttendanceApi,
  scanBatchAttendanceApi,
  scanBatchImagesApi,
  getAttendanceSummaryApi,
  getMyAttendanceApi,
} from "@/api/attendance";
import type { ScanBatchImagesRequest, ScanBatchRequest } from "@/types/attendance";

export const attendanceKeys = {
  all: ["attendance"] as const,
  byDate: (date: string, programId?: string, semesterId?: string, subjectId?: string) =>
    ["attendance", "date", date, programId, semesterId, subjectId] as const,
  byId: (id: string) => ["attendance", id] as const,
};

export function useAttendanceByDate(date: string, programId?: string, semesterId?: string, subjectId?: string) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: attendanceKeys.byDate(date, programId, semesterId, subjectId),
    queryFn: () => getAttendanceByDateApi(date, programId, semesterId, subjectId),
    enabled: (!!date && !!programId && !!semesterId && !!subjectId) && isAuth,
  });
}

export function useMarkAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markAttendanceApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}

export function useScanBatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ScanBatchRequest) => scanBatchAttendanceApi(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}

export function useScanBatchImages() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ScanBatchImagesRequest) => scanBatchImagesApi(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}

export function useAttendanceSummary(programId?: string, semesterId?: string, subjectId?: string, startDate?: string, endDate?: string) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: ["attendance", "summary", programId, semesterId, subjectId, startDate, endDate],
    queryFn: () => getAttendanceSummaryApi(programId!, semesterId!, subjectId!, startDate!, endDate!),
    enabled: (!!programId && !!semesterId && !!subjectId && !!startDate && !!endDate) && isAuth,
  });
}

export function useMyAttendance(params?: { start_date?: string; end_date?: string; subject_id?: string; status?: string; skip?: number; limit?: number }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: ["attendance", "my", params],
    queryFn: () => getMyAttendanceApi(params), enabled: isAuth });
}