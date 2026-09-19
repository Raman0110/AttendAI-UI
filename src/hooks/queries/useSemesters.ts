import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getSemestersApi,
  createSemesterApi,
  updateSemesterApi,
  deleteSemesterApi,
} from "@/api/semesters";

export const semestersKeys = {
  all: ["semesters"] as const,
};

export function useSemesters() {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: semestersKeys.all, queryFn: () => getSemestersApi() , enabled: isAuth });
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