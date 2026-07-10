import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSubjectsApi,
  createSubjectApi,
  updateSubjectApi,
  deleteSubjectApi,
} from "@/api/subjects";
import type { SubjectCreateRequest, SubjectUpdateRequest } from "@/types/attendance";

export const subjectKeys = {
  all: ["subjects"] as const,
};

export function useSubjects() {
  return useQuery({
    queryKey: subjectKeys.all,
    queryFn: () => getSubjectsApi(),
  });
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
