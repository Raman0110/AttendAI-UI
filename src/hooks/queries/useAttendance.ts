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
} from "@/api/attendance";
import type { ScanBatchImagesRequest } from "@/types/attendance";

export const attendanceKeys = {
  all: ["attendance"] as const,
  byUser: (userId: string) => ["attendance", "user", userId] as const,
  byDate: (date: string, programId?: string, semesterId?: string) =>
    ["attendance", "date", date, programId, semesterId] as const,
  byId: (id: string) => ["attendance", id] as const,
};

export function useAttendanceByUser(userId: string) {
  return useQuery({
    queryKey: attendanceKeys.byUser(userId),
    queryFn: () => getAttendanceByUserApi(userId),
    enabled: !!userId,
  });
}

export function useAttendanceByDate(date: string, programId?: string, semesterId?: string) {
  return useQuery({
    queryKey: attendanceKeys.byDate(date, programId, semesterId),
    queryFn: () => getAttendanceByDateApi(date, programId, semesterId),
    enabled: !!date,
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
    mutationFn: (encoding: number[]) => scanFaceAttendanceApi(encoding),
    onSuccess: () => qc.invalidateQueries({ queryKey: attendanceKeys.all }),
  });
}

export function useScanBatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (encodings: number[][]) => scanBatchAttendanceApi(encodings),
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
