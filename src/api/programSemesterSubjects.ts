import { getAxiosInstance } from "./axios/AxiosInstance";
import type { ApiResponse } from "@/types";
import type { ProgramSemesterSubject } from "@/types/semester";

const axios = getAxiosInstance();

const base = (programId: string, semesterId: string) =>
  `/programs/${programId}/semesters/${semesterId}/subjects`;

export const getProgramSemesterSubjectsApi = async (
  programId: string,
  semesterId: string
): Promise<ApiResponse<ProgramSemesterSubject[]>> => {
  const { data } = await axios.get<ApiResponse<ProgramSemesterSubject[]>>(base(programId, semesterId));
  return data;
};

export const assignSubjectsToProgramSemesterApi = async (
  programId: string,
  semesterId: string,
  subjectIds: string[]
): Promise<ApiResponse<ProgramSemesterSubject[]>> => {
  const { data } = await axios.post<ApiResponse<ProgramSemesterSubject[]>>(base(programId, semesterId), {
    subject_ids: subjectIds,
  });
  return data;
};

export const removeSubjectFromProgramSemesterApi = async (
  programId: string,
  semesterId: string,
  mappingId: string
): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(`${base(programId, semesterId)}/${mappingId}`);
  return data;
};

export const getProgramSubjectMappingsApi = async (
  programId: string
): Promise<ApiResponse<ProgramSemesterSubject[]>> => {
  const { data } = await axios.get<ApiResponse<ProgramSemesterSubject[]>>(
    `/programs/${programId}/semester-subjects`
  );
  return data;
};
