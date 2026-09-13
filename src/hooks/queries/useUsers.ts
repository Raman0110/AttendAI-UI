import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getUsersApi,
  getUsersCountApi,
  getUserByIdApi,
  updateUserApi,
  deleteUserApi,
  assignRoleApi,
  removeRoleApi,
} from "@/api/users";
import { registerApi } from "@/api/auth";
import type { RegisterRequest } from "@/types/auth";

export const usersKeys = {
  all: ["users"] as const,
  byId: (id: string) => ["users", id] as const,
  count: (search?: string) => ["users", "count", search ?? ""] as const,
};

export function useUsers(params?: { search?: string; skip?: number; limit?: number }) {
  return useQuery({ queryKey: [...usersKeys.all, params], queryFn: () => getUsersApi(params) });
}

export function useUsersCount(search?: string) {
  return useQuery({ queryKey: usersKeys.count(search), queryFn: () => getUsersCountApi(search) });
}

export function useUserById(id: string) {
  return useQuery({
    queryKey: usersKeys.byId(id),
    queryFn: () => getUserByIdApi(id),
    enabled: !!id,
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RegisterRequest) => registerApi(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: usersKeys.all }),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Parameters<typeof updateUserApi>[1]) =>
      updateUserApi(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: usersKeys.all }),
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteUserApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: usersKeys.all }),
  });
}

export function useAssignRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, roleName }: { userId: string; roleName: string }) =>
      assignRoleApi(userId, roleName),
    onSuccess: () => qc.invalidateQueries({ queryKey: usersKeys.all }),
  });
}

export function useRemoveRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
      removeRoleApi(userId, roleId),
    onSuccess: () => qc.invalidateQueries({ queryKey: usersKeys.all }),
  });
}
