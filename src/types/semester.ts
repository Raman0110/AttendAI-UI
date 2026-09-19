export interface Semester {
  id: string;
  code: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export interface SemesterCreateRequest {
  code: string;
  name: string;
  description?: string;
  is_active?: boolean;
}

export interface SemesterUpdateRequest {
  code?: string;
  name?: string;
  description?: string;
  is_active?: boolean;
}

export interface ProgramSemester {
  id: string;
  program_id: string;
  program_name: string | null;
  semester_id: string;
  semester_name: string | null;
  semester_code: string | null;
  is_active: boolean;
  created_date: string;
}

export interface ProgramSemesterSubject {
  id: string;
  program_id: string;
  program_name: string | null;
  semester_id: string;
  semester_name: string | null;
  subject_id: string;
  subject_name: string | null;
  subject_code: string | null;
  is_active: boolean;
  created_date: string;
}