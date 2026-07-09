import { getAxiosInstance } from "./axios/AxiosInstance";
import type { ApiResponse } from "@/types";
import type { ProgramSemester } from "@/types/semester";

const axios = getAxiosInstance();

export const getProgramSemestersApi = async (programId: string): Promise<ApiResponse<ProgramSemester[]>> => {
  const { data } = await axios.get<ApiResponse<ProgramSemester[]>>(`/programs/${programId}/semesters`);
  return data;
};

export const assignSemestersToProgramApi = async (programId: string, semesterIds: string[]): Promise<ApiResponse<ProgramSemester[]>> => {
  const { data } = await axios.post<ApiResponse<ProgramSemester[]>>(`/programs/${programId}/semesters`, {
    semester_ids: semesterIds,
  });
  return data;
};

export const removeSemesterFromProgramApi = async (programId: string, assignmentId: string): Promise<ApiResponse<null>> => {
  const { data } = await axios.delete<ApiResponse<null>>(`/programs/${programId}/semesters/${assignmentId}`);
  return data;
};