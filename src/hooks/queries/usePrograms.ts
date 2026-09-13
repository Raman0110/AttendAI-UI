import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getProgramsApi,
  getProgramsCountApi,
  getActiveProgramsApi,
  createProgramApi,
  updateProgramApi,
  deleteProgramApi,
} from "@/api/programs";

export const programsKeys = {
  all: ["programs"] as const,
  active: ["programs", "active"] as const,
  count: (search?: string) => ["programs", "count", search ?? ""] as const,
};

export function usePrograms(params?: { search?: string; skip?: number; limit?: number }) {
  return useQuery({ queryKey: [...programsKeys.all, params], queryFn: () => getProgramsApi(params) });
}

export function useProgramsCount(search?: string) {
  return useQuery({ queryKey: programsKeys.count(search), queryFn: () => getProgramsCountApi(search) });
}

export function useActivePrograms() {
  return useQuery({ queryKey: programsKeys.active, queryFn: getActiveProgramsApi });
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
