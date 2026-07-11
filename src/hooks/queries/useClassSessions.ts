import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getClassSessionsApi,
  createClassSessionApi,
  startSessionApi,
  endSessionApi,
  deleteClassSessionApi,
} from "@/api/classSessions";
import type { ClassSessionCreateRequest, StartSessionRequest } from "@/api/classSessions";

export const classSessionKeys = {
  all: ["classSessions"] as const,
  list: (programId: string, semesterId: string, startDate: string, endDate: string) =>
    ["classSessions", programId, semesterId, startDate, endDate] as const,
};

export function useClassSessions(
  programId?: string, semesterId?: string, startDate?: string, endDate?: string,
) {
  return useQuery({
    queryKey: classSessionKeys.list(programId!, semesterId!, startDate!, endDate!),
    queryFn: () => getClassSessionsApi(programId!, semesterId!, startDate!, endDate!),
    enabled: !!programId && !!semesterId && !!startDate && !!endDate,
  });
}

export function useCreateClassSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ClassSessionCreateRequest) => createClassSessionApi(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: classSessionKeys.all }),
  });
}

export function useStartSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: StartSessionRequest) => startSessionApi(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: classSessionKeys.all }),
  });
}

export function useEndSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => endSessionApi(sessionId),
    onSuccess: () => qc.invalidateQueries({ queryKey: classSessionKeys.all }),
  });
}

export function useDeleteClassSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteClassSessionApi(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: classSessionKeys.all }),
  });
}
