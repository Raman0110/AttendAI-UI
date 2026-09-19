import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import { createLeaveApi, getMyLeavesApi, getPendingLeavesApi, reviewLeaveApi, getLeaveHistoryApi } from "@/api/leave";

export const leaveKeys = {
  my: ["leave", "my"] as const,
  pending: ["leave", "pending"] as const,
  history: ["leave", "history"] as const,
};

export function useMyLeave() {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: leaveKeys.my, queryFn: getMyLeavesApi , enabled: isAuth });
}
export function usePendingLeaves() {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: leaveKeys.pending, queryFn: getPendingLeavesApi , enabled: isAuth });
}
export function useCreateLeave() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createLeaveApi, onSuccess: () => qc.invalidateQueries({ queryKey: leaveKeys.my }) });
}
export function useReviewLeave() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, status, remarks }: { id: string; status: "approved" | "rejected"; remarks?: string }) => reviewLeaveApi(id, status, remarks), onSuccess: () => { qc.invalidateQueries({ queryKey: leaveKeys.pending }); qc.invalidateQueries({ queryKey: leaveKeys.history }); } });
}
export function useLeaveHistory(params?: { status?: string; skip?: number; limit?: number }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: [...leaveKeys.history, params], queryFn: () => getLeaveHistoryApi(params) , enabled: isAuth });
}