import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMyNotificationsApi, getUnreadCountApi, markReadApi, markAllReadApi } from "@/api/notifications";
import { useAuthStore } from "@/stores/authStore";

export const notificationsKeys = {
  all: ["notifications"] as const,
  list: (userId?: string, params?: { unread_only?: boolean; limit?: number; skip?: number }) =>
    ["notifications", "list", userId ?? "guest", params?.unread_only ?? false, params?.limit ?? 10, params?.skip ?? 0] as const,
  unread: (userId?: string) => ["notifications", "unread-count", userId ?? "guest"] as const,
};

export function useNotifications(params?: { unread_only?: boolean; limit?: number; skip?: number }, _enablePolling = true) {
  const userId = useAuthStore((s) => s.user?.id);
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: notificationsKeys.list(userId, params),
    queryFn: () => getMyNotificationsApi(params),
    enabled: !!userId && isAuth,
    refetchInterval: false, // Pure WS: zero polling, push only + visibility fallback
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    gcTime: 0,
  });
}

export function useUnreadCount(_enablePolling = true) {
  const userId = useAuthStore((s) => s.user?.id);
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: notificationsKeys.unread(userId),
    queryFn: getUnreadCountApi,
    enabled: !!userId && isAuth,
    refetchInterval: false, // Pure WS: zero polling
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    gcTime: 0,
  });
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markReadApi,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notificationsKeys.all });
      // Also force refresh of target pages (attendance, leave, dashboard) so navigation shows fresh data without manual reload
      qc.invalidateQueries({ queryKey: ["attendance"] });
      qc.invalidateQueries({ queryKey: ["leave"] });
      qc.invalidateQueries({ queryKey: ["leaves"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["my-attendance"] });
    },
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markAllReadApi,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notificationsKeys.all });
      qc.invalidateQueries({ queryKey: ["attendance"] });
      qc.invalidateQueries({ queryKey: ["leave"] });
      qc.invalidateQueries({ queryKey: ["leaves"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
