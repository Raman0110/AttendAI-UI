import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getUsersApi,
  getUsersCountApi,
  getUserByIdApi,
  updateUserApi,
  deleteUserApi,
} from "@/api/users";
import { registerApi } from "@/api/auth";
import type { RegisterRequest } from "@/types/auth";

export const usersKeys = {
  all: ["users"] as const,
  byId: (id: string) => ["users", id] as const,
  count: (search?: string) => ["users", "count", search ?? ""] as const,
  list: (params?: { search?: string; skip?: number; limit?: number }) =>
    ["users", "list", params?.search ?? "", params?.skip ?? 0, params?.limit ?? 10] as const,
};

export function useUsers(params?: { search?: string; skip?: number; limit?: number }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: usersKeys.list(params), queryFn: () => getUsersApi(params) , enabled: isAuth });
}

export function useUsersCount(search?: string) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: usersKeys.count(search), queryFn: () => getUsersCountApi(search) , enabled: isAuth });
}

export function useUserById(id: string) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: usersKeys.byId(id),
    queryFn: () => getUserByIdApi(id),
    enabled: (!!id) && isAuth,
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