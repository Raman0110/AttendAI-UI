export interface RecentAttendanceItem {
  id: string;
  user_name: string;
  status: string;
  timestamp: string;
}

export interface AttendanceByDay {
  date: string;
  present: number;
  late: number;
  absent: number;
  total: number;
  percentage: number | null;
}

export interface SubjectBreakdown {
  subject_id: string;
  subject_name: string;
  total: number;
  present: number;
  late: number;
  absent: number;
  percentage: number | null;
}

export interface StudentRank {
  user_id: string;
  user_name: string;
  total_days: number;
  present: number;
  late: number;
  absent: number;
  percentage: number | null;
}

export interface MLAtRisk {
  user_id: string;
  user_name: string;
  attendance_rate: number;
  late_rate: number;
  percentage: number;
  present: number;
  late: number;
  total_days: number;
  risk_score: number;
  risk_label: "at-risk" | "safe";
}

export interface DashboardSummary {
  total_students: number;
  total_enrolled_faces: number;
  total_roles: number;
  today_present: number;
  today_absent: number;
  today_late: number;
  today_total: number;
  attendance_percentage: number | null;
  recent_attendance: RecentAttendanceItem[];
  attendance_by_day: AttendanceByDay[];
  subject_breakdown: SubjectBreakdown[];
  at_risk_students: StudentRank[];
}

export interface TeacherDashboardSummary {
  total_students: number;
  total_enrolled_faces: number;
  today_present: number;
  today_absent: number;
  today_late: number;
  today_total: number;
  attendance_percentage: number | null;
  recent_attendance: RecentAttendanceItem[];
  attendance_by_day: AttendanceByDay[];
  subject_breakdown: SubjectBreakdown[];
  at_risk_students: StudentRank[];
}

export interface StudentDashboardSummary {
  total_classes: number;
  present: number;
  late: number;
  absent: number;
  attendance_percentage: number | null;
  recent_attendance: RecentAttendanceItem[];
  attendance_by_day: AttendanceByDay[];
}

export interface AdminOverview {
  total_students: number;
  total_teachers: number;
  total_roles: number;
  total_programs: number;
  total_semesters: number;
  total_subjects: number;
  total_enrolled_faces: number;
  total_sessions: number;
}

export interface DashboardFilters {
  program_id?: string;
  semester_id?: string;
  subject_id?: string;
  start_date?: string;
  end_date?: string;
}
