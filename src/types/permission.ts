export interface Permission {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface PermissionCreateRequest {
  name: string;
  description?: string;
}

export interface PermissionUpdateRequest {
  name?: string;
  description?: string;
}
