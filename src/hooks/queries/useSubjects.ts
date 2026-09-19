import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getSubjectsApi,
  getSubjectsCountApi,
  createSubjectApi,
  updateSubjectApi,
  deleteSubjectApi,
} from "@/api/subjects";
import type { SubjectCreateRequest, SubjectUpdateRequest } from "@/types/attendance";

export const subjectKeys = {
  all: ["subjects"] as const,
  count: (search?: string) => ["subjects", "count", search ?? ""] as const,
};

export function useSubjects(params?: { search?: string; skip?: number; limit?: number }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: [...subjectKeys.all, params],
    queryFn: () => getSubjectsApi(params), enabled: isAuth });
}

export function useSubjectsCount(search?: string) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: subjectKeys.count(search),
    queryFn: () => getSubjectsCountApi(search), enabled: isAuth });
}

export function useCreateSubject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubjectCreateRequest) => createSubjectApi(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: subjectKeys.all }),
  });
}

export function useUpdateSubject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & SubjectUpdateRequest) =>
      updateSubjectApi(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: subjectKeys.all }),
  });
}

export function useDeleteSubject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteSubjectApi(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: subjectKeys.all }),
  });
}