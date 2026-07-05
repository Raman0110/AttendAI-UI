export interface Semester {
  id: string;
  code: string;
  name: string;
  description: string | null;
  is_active: boolean;
  program_id: string | null;
  program_name: string | null;
  created_at: string;
}

export interface SemesterCreateRequest {
  code: string;
  name: string;
  description?: string;
  is_active?: boolean;
  program_id?: string;
}

export interface SemesterUpdateRequest {
  code?: string;
  name?: string;
  description?: string;
  is_active?: boolean;
  program_id?: string;
}
