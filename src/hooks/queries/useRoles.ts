import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getRolesApi,
  getRoleByIdApi,
  createRoleApi,
  updateRoleApi,
  deleteRoleApi,
} from "@/api/roles";

export const rolesKeys = {
  all: ["roles"] as const,
  byId: (id: string) => ["roles", id] as const,
};

export function useRoles() {
  return useQuery({ queryKey: rolesKeys.all, queryFn: getRolesApi });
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
