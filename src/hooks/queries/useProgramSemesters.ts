import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getProgramSemestersApi,
  assignSemestersToProgramApi,
  removeSemesterFromProgramApi,
} from "@/api/programSemesters";

export function useProgramSemesters(programId: string | undefined) {
  return useQuery({
    queryKey: ["programSemesters", programId],
    queryFn: () => getProgramSemestersApi(programId!),
    enabled: !!programId,
  });
}

export function useAssignProgramSemesters() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ programId, semesterIds }: { programId: string; semesterIds: string[] }) =>
      assignSemestersToProgramApi(programId, semesterIds),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["programSemesters", variables.programId] });
    },
  });
}

export function useRemoveProgramSemester() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ programId, assignmentId }: { programId: string; assignmentId: string }) =>
      removeSemesterFromProgramApi(programId, assignmentId),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["programSemesters", variables.programId] });
    },
  });
}