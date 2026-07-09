import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getProgramsApi,
  getActiveProgramsApi,
  createProgramApi,
  updateProgramApi,
  deleteProgramApi,
} from "@/api/programs";

export const programsKeys = {
  all: ["programs"] as const,
  active: ["programs", "active"] as const,
};

export function usePrograms() {
  return useQuery({ queryKey: programsKeys.all, queryFn: () => getProgramsApi() });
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
