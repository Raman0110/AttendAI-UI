import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSemestersApi,
  getActiveSemestersApi,
  createSemesterApi,
  updateSemesterApi,
  deleteSemesterApi,
} from "@/api/semesters";

export const semestersKeys = {
  all: ["semesters"] as const,
  active: ["semesters", "active"] as const,
};

export function useSemesters() {
  return useQuery({ queryKey: semestersKeys.all, queryFn: () => getSemestersApi() });
}

export function useActiveSemesters() {
  return useQuery({ queryKey: semestersKeys.active, queryFn: getActiveSemestersApi });
}

export function useCreateSemester() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createSemesterApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: semestersKeys.all }),
  });
}

export function useUpdateSemester() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Parameters<typeof updateSemesterApi>[1]) =>
      updateSemesterApi(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: semestersKeys.all }),
  });
}

export function useDeleteSemester() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteSemesterApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: semestersKeys.all }),
  });
}
