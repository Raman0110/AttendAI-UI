import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getRolesApi,
  getRolesCountApi,
  getRoleByIdApi,
  createRoleApi,
  updateRoleApi,
  deleteRoleApi,
} from "@/api/roles";

export const rolesKeys = {
  all: ["roles"] as const,
  byId: (id: string) => ["roles", id] as const,
  count: (search?: string) => ["roles", "count", search ?? ""] as const,
};

export function useRoles(params?: { search?: string; skip?: number; limit?: number }) {
  return useQuery({ queryKey: [...rolesKeys.all, params], queryFn: () => getRolesApi(params) });
}

export function useRolesCount(search?: string) {
  return useQuery({ queryKey: rolesKeys.count(search), queryFn: () => getRolesCountApi(search) });
}

export function useRoleById(id: string) {
  return useQuery({
    queryKey: rolesKeys.byId(id),
    queryFn: () => getRoleByIdApi(id),
    enabled: !!id,
  });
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
