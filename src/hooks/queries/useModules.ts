import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getModulesApi,
  createModuleApi,
  updateModuleApi,
  deleteModuleApi,
} from "@/api/modules";

export const modulesKeys = {
  all: ["modules"] as const,
};

export function useModules() {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: modulesKeys.all, queryFn: getModulesApi , enabled: isAuth });
}

export function useCreateModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createModuleApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: modulesKeys.all }),
  });
}

export function useUpdateModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Parameters<typeof updateModuleApi>[1]) =>
      updateModuleApi(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: modulesKeys.all }),
  });
}

export function useDeleteModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteModuleApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: modulesKeys.all }),
  });
}