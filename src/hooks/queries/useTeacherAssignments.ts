import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getTeacherAssignmentsApi,
  assignTeacherApi,
  bulkAssignTeacherApi,
  unassignTeacherApi,
  clearTeacherAssignmentsApi,
} from "@/api/teacherAssignments";

export const teacherAssignmentKeys = {
  byUser: (userId: string) => ["teacher-assignments", userId] as const,
};

export function useTeacherAssignments(userId: string) {
  return useQuery({
    queryKey: teacherAssignmentKeys.byUser(userId),
    queryFn: () => getTeacherAssignmentsApi(userId),
    enabled: !!userId,
  });
}

export function useAssignTeacher() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, ...data }: { userId: string } & Parameters<typeof assignTeacherApi>[1]) =>
      assignTeacherApi(userId, data),
    onSuccess: (_data, variables) =>
      qc.invalidateQueries({ queryKey: teacherAssignmentKeys.byUser(variables.userId) }),
  });
}

export function useBulkAssignTeacher() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, assignments }: { userId: string; assignments: { program_id: string; semester_id: string; subject_id: string }[] }) =>
      bulkAssignTeacherApi(userId, assignments),
    onSuccess: (_data, variables) =>
      qc.invalidateQueries({ queryKey: teacherAssignmentKeys.byUser(variables.userId) }),
  });
}

export function useUnassignTeacher() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, assignmentId }: { userId: string; assignmentId: string }) =>
      unassignTeacherApi(userId, assignmentId),
    onSuccess: (_data, variables) =>
      qc.invalidateQueries({ queryKey: teacherAssignmentKeys.byUser(variables.userId) }),
  });
}

export function useClearTeacherAssignments() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: clearTeacherAssignmentsApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teacher-assignments"] }),
  });
}
