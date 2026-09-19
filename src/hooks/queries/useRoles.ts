import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getRolesApi,
  getRolesCountApi,
  createRoleApi,
  updateRoleApi,
  deleteRoleApi,
} from "@/api/roles";

export const rolesKeys = {
  all: ["roles"] as const,
  count: (search?: string) => ["roles", "count", search ?? ""] as const,
  list: (params?: { search?: string; skip?: number; limit?: number }) =>
    ["roles", "list", params?.search ?? "", params?.skip ?? 0, params?.limit ?? 10] as const,
};

export function useRoles(params?: { search?: string; skip?: number; limit?: number }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: rolesKeys.list(params), queryFn: () => getRolesApi(params) , enabled: isAuth });
}

export function useRolesCount(search?: string) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: rolesKeys.count(search), queryFn: () => getRolesCountApi(search) , enabled: isAuth });
}

export function useCreateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createRoleApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: rolesKeys.all }),
  });
}

export function useUpdateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Parameters<typeof updateRoleApi>[1]) =>
      updateRoleApi(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: rolesKeys.all }),
  });
}

export function useDeleteRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteRoleApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: rolesKeys.all }),
  });
}