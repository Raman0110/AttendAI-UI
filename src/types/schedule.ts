export interface ScheduleSlot {
  id: string;
  program_id: string;
  program_name: string | null;
  semester_id: string;
  semester_name: string | null;
  subject_id: string;
  subject_name: string | null;
  teacher_id: string;
  teacher_name: string | null;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
  created_date: string;
}

export interface ScheduleSlotCreateRequest {
  program_id: string;
  semester_id: string;
  subject_id: string;
  teacher_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
}

export const WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
