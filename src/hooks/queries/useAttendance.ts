import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAttendanceByUserApi,
  getAttendanceByDateApi,
  getAttendanceByRangeApi,
  getAttendanceByIdApi,
  markAttendanceApi,
  scanFaceAttendanceApi,
  scanBatchAttendanceApi,
  scanBatchImagesApi,
  createAttendanceApi,
  updateAttendanceApi,
  deleteAttendanceApi,
  getAttendanceSummaryApi,
  getMyAttendanceApi,
} from "@/api/attendance";
import type { ScanBatchImagesRequest, ScanBatchRequest } from "@/types/attendance";

export const attendanceKeys = {
  all: ["attendance"] as const,
  byUser: (userId: string) => ["attendance", "user", userId] as const,
  byDate: (date: string, programId?: string, semesterId?: string, subjectId?: string) =>
    ["attendance", "date", date, programId, semesterId, subjectId] as const,
  byId: (id: string) => ["attendance", id] as const,
};

export function useAttendanceByUser(userId: string) {
  return useQuery({
    queryKey: attendanceKeys.byUser(userId),
    queryFn: () => getAttendanceByUserApi(userId),
    enabled: !!userId,
  });
}

export function useAttendanceByDate(date: string, programId?: string, semesterId?: string, subjectId?: string) {
  return useQuery({
    queryKey: attendanceKeys.byDate(date, programId, semesterId, subjectId),
    queryFn: () => getAttendanceByDateApi(date, programId, semesterId, subjectId),
    enabled: !!date && !!programId && !!semesterId && !!subjectId,
  });
}

export function useMarkAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markAttendanceApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}

export function useScanAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ encoding, subjectId }: { encoding: number[]; subjectId: string }) =>
      scanFaceAttendanceApi(encoding, subjectId),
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

export function useCreateAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAttendanceApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}

export function useUpdateAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Parameters<typeof updateAttendanceApi>[1]) =>
      updateAttendanceApi(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}

export function useDeleteAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAttendanceApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}

export function useAttendanceSummary(programId?: string, semesterId?: string, subjectId?: string, startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: ["attendance", "summary", programId, semesterId, subjectId, startDate, endDate],
    queryFn: () => getAttendanceSummaryApi(programId!, semesterId!, subjectId!, startDate!, endDate!),
    enabled: !!programId && !!semesterId && !!subjectId && !!startDate && !!endDate,
  });
}

export function useMyAttendance(params?: { start_date?: string; end_date?: string; subject_id?: string; status?: string; skip?: number; limit?: number }) {
  return useQuery({
    queryKey: ["attendance", "my", params],
    queryFn: () => getMyAttendanceApi(params),
  });
}
