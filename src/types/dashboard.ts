export interface RecentAttendanceItem {
  id: string;
  user_name: string;
  status: string;
  timestamp: string;
}

export interface AttendanceByDay {
  date: string;
  present: number;
  absent: number;
}

export interface DashboardSummary {
  total_students: number;
  total_enrolled_faces: number;
  total_roles: number;
  today_present: number;
  today_absent: number;
  today_total: number;
  attendance_percentage: number | null;
  recent_attendance: RecentAttendanceItem[];
  attendance_by_day: AttendanceByDay[];
}

export interface TeacherDashboardSummary {
  total_students: number;
  total_enrolled_faces: number;
  today_present: number;
  today_absent: number;
  today_total: number;
  attendance_percentage: number | null;
  recent_attendance: RecentAttendanceItem[];
}

export interface StudentDashboardSummary {
  total_classes: number;
  present: number;
  absent: number;
  attendance_percentage: number | null;
  recent_attendance: RecentAttendanceItem[];
}
