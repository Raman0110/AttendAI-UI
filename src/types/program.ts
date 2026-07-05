export interface Program {
  id: string;
  code: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ProgramCreateRequest {
  code: string;
  name: string;
  description?: string;
  is_active?: boolean;
}

export interface ProgramUpdateRequest {
  code?: string;
  name?: string;
  description?: string;
  is_active?: boolean;
}
