import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPermissionsApi,
  createPermissionApi,
  updatePermissionApi,
  deletePermissionApi,
} from "@/api/permissions";

export const permissionsKeys = {
  all: ["permissions"] as const,
};

export function usePermissions() {
  return useQuery({ queryKey: permissionsKeys.all, queryFn: getPermissionsApi });
}

export function useCreatePermission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createPermissionApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: permissionsKeys.all }),
  });
}

export function useUpdatePermission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Parameters<typeof updatePermissionApi>[1]) =>
      updatePermissionApi(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: permissionsKeys.all }),
  });
}

export function useDeletePermission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deletePermissionApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: permissionsKeys.all }),
  });
}
