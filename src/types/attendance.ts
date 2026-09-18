export interface Subject {
  id: string;
  name: string;
  code: string;
  description: string | null;
  duration: number;
  created_at: string;
  updated_at: string | null;
}

export interface SubjectCreateRequest {
  name: string;
  code: string;
  description?: string;
  duration?: number;
}

export interface SubjectUpdateRequest {
  name?: string;
  code?: string;
  description?: string;
  duration?: number;
}

export interface AttendanceRecord {
  id: string;
  user_id: string;
  user_name?: string | null;
  subject_id: string;
  subject_name?: string | null;
  time: string;
  date: string;
  status: string;
  confidence: number | null;
  created_at: string;
}

export interface AttendanceCreateRequest {
  user_id: string;
  subject_id: string;
  time: string;
  date: string;
  status: string;
  confidence?: number;
  program_id?: string;
  semester_id?: string;
}

export interface AttendanceUpdateRequest {
  subject_id?: string;
  time?: string;
  status?: string;
  confidence?: number;
}

export interface ScanMatchResult {
  user_id: string | null;
  user_name: string | null;
  confidence: number | null;
  attendance: AttendanceRecord | null;
  status: "matched" | "already_marked" | "unrecognized" | "pending" | "not_enrolled";
  box?: number[] | null;
  landmarks?: number[][] | null;
}

export interface ScanBatchImagesRequest {
  images: string[];
  program_id: string;
  semester_id: string;
  subject_id: string;
}

export interface ScanBatchRequest {
  encodings: number[][];
  program_id: string;
  semester_id: string;
  subject_id: string;
}

export interface ScanBatchResponse {
  results: ScanMatchResult[];
}

export interface AttendanceSummaryStudent {
  user_id: string;
  user_name: string | null;
  total_days: number;
  present_days: number;
  late_days: number;
  absent_days: number;
  percentage: number;
}

export interface AttendanceSummary {
  program_id: string;
  program_name: string | null;
  semester_id: string;
  semester_name: string | null;
  subject_id: string;
  subject_name: string | null;
  start_date: string;
  end_date: string;
  total_class_days: number;
  students: AttendanceSummaryStudent[];
}

export interface ClassSession {
  id: string;
  program_id: string;
  program_name: string | null;
  semester_id: string;
  semester_name: string | null;
  date: string;
  topic: string | null;
  created_at: string;
  updated_at: string | null;
}
