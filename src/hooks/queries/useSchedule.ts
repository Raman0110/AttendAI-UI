import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getScheduleApi,
  getMyScheduleApi,
  createScheduleSlotApi,
  updateScheduleSlotApi,
  deleteScheduleSlotApi,
} from "@/api/schedule";
import type { ScheduleSlotCreateRequest } from "@/types/schedule";

export function useSchedule(programId: string | undefined, semesterId: string | undefined) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: ["schedule", programId, semesterId],
    queryFn: () => getScheduleApi(programId!, semesterId!),
    enabled: (!!programId) && (!!semesterId) && isAuth,
  });
}

export function useMySchedule() {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery({
    queryKey: ["schedule", "my", userId],
    queryFn: getMyScheduleApi,
    enabled: (!!userId) && isAuth,
  });
}

export function useCreateScheduleSlot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createScheduleSlotApi,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["schedule"] });
    },
  });
}

export function useUpdateScheduleSlot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<ScheduleSlotCreateRequest>) =>
      updateScheduleSlotApi(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["schedule"] });
    },
  });
}

export function useDeleteScheduleSlot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteScheduleSlotApi,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["schedule"] });
    },
  });
}
