export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string | null;
  phone_number: string | null;
  parent_number: string | null;
  parent_email: string | null;
  role: string | null;
  is_active: boolean;
  is_superuser: boolean;
  created_at: string;
  updated_at: string;
  semester_id: string | null;
  program_id: string | null;
}

export interface UserUpdateRequest {
  username?: string;
  email?: string;
  full_name?: string;
  role?: string;
  program_id?: string;
  semester_id?: string;
  phone_number?: string;
  parent_number?: string;
  parent_email?: string;
  is_active?: boolean;
  is_superuser?: boolean;
}

export interface UserRole {
  id: string;
  name: string;
  description?: string;
}
