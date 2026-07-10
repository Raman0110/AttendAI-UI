export interface TeacherAssignment {
  id: string;
  teacher_id: string;
  teacher_name: string | null;
  program_id: string;
  program_name: string | null;
  semester_id: string;
  semester_name: string | null;
  subject_id: string;
  subject_name: string | null;
  is_active: boolean;
  created_date: string;
}

export interface TeacherAssignmentCreateRequest {
  teacher_id: string;
  program_id: string;
  semester_id: string;
  subject_id: string;
}
