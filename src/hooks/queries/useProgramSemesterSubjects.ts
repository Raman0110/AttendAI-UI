import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import {
  getProgramSemesterSubjectsApi,
  getProgramSubjectMappingsApi,
  assignSubjectsToProgramSemesterApi,
  removeSubjectFromProgramSemesterApi,
} from "@/api/programSemesterSubjects";

export function useProgramSemesterSubjects(programId: string | undefined, semesterId: string | undefined) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: ["programSemesterSubjects", programId, semesterId],
    queryFn: () => getProgramSemesterSubjectsApi(programId!, semesterId!),
    enabled: (!!programId) && (!!semesterId) && isAuth,
  });
}

export function useProgramSubjectMappings(programId: string | undefined) {
  const isAuth = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({
    queryKey: ["programSubjectMappings", programId],
    queryFn: () => getProgramSubjectMappingsApi(programId!),
    enabled: (!!programId) && isAuth,
  });
}

export function useAssignProgramSemesterSubjects() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ programId, semesterId, subjectIds }: { programId: string; semesterId: string; subjectIds: string[] }) =>
      assignSubjectsToProgramSemesterApi(programId, semesterId, subjectIds),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["programSemesterSubjects", variables.programId, variables.semesterId] });
      qc.invalidateQueries({ queryKey: ["programSubjectMappings", variables.programId] });
    },
  });
}

export function useRemoveProgramSemesterSubject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ programId, semesterId, mappingId }: { programId: string; semesterId: string; mappingId: string }) =>
      removeSubjectFromProgramSemesterApi(programId, semesterId, mappingId),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["programSemesterSubjects", variables.programId, variables.semesterId] });
      qc.invalidateQueries({ queryKey: ["programSubjectMappings", variables.programId] });
    },
  });
}
