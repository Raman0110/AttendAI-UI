export interface Holiday {
  id: string;
  date: string;
  title: string;
  description?: string | null;
  program_id?: string | null;
  program_name?: string | null;
  is_recurring: boolean;
  is_active: boolean;
  created_date: string;
  modified_date: string;
}

export interface HolidayCreateRequest {
  date: string;
  title: string;
  description?: string;
  program_id?: string | null;
  is_recurring?: boolean;
}

export interface HolidayUpdateRequest {
  date?: string;
  title?: string;
  description?: string;
  program_id?: string | null;
  is_recurring?: boolean;
}
