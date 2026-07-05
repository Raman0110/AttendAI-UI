export interface AuthModule {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface ModuleCreateRequest {
  name: string;
  description?: string;
}

export interface ModuleUpdateRequest {
  name?: string;
  description?: string;
}
