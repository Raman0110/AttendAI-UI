import type { ApiResponse } from "./index";

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  full_name: string | null;
  phone_number: string | null;
  parent_number: string | null;
  parent_email: string | null;
  role: string;
  is_active: boolean;
  is_superuser: boolean;
  created_at: string;
  updated_at: string;
  semester_id: string | null;
  program_id: string | null;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  full_name?: string;
  role?: string;
  program_id?: string;
  semester_id?: string;
  phone_number?: string;
  parent_number?: string;
  parent_email?: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export type LoginResponse = ApiResponse<TokenResponse>;
export type ProfileResponse = ApiResponse<UserProfile>;
