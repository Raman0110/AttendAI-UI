import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getProgramsApi,
  getProgramsCountApi,
  createProgramApi,
  updateProgramApi,
  deleteProgramApi,
} from "@/api/programs";

export const programsKeys = {
  all: ["programs"] as const,
  count: (search?: string) => ["programs", "count", search ?? ""] as const,
  list: (params?: { search?: string; skip?: number; limit?: number }) =>
    ["programs", "list", params?.search ?? "", params?.skip ?? 0, params?.limit ?? 10] as const,
};

export function usePrograms(params?: { search?: string; skip?: number; limit?: number }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: programsKeys.list(params), queryFn: () => getProgramsApi(params) , enabled: isAuth });
}

export function useProgramsCount(search?: string) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: programsKeys.count(search), queryFn: () => getProgramsCountApi(search) , enabled: isAuth });
}

export function useCreateProgram() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createProgramApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: programsKeys.all }),
  });
}

export function useUpdateProgram() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Parameters<typeof updateProgramApi>[1]) =>
      updateProgramApi(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: programsKeys.all }),
  });
}

export function useDeleteProgram() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteProgramApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: programsKeys.all }),
  });
}