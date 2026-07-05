import type { ModulePermission } from "./modulePermission";
import type { Role } from "./role";

export interface RoleModulePermission {
  id: string;
  role_id: string;
  module_permission_id: string;
  role?: Role;
  module_permission?: ModulePermission;
}

export interface RoleModulePermissionCreateRequest {
  role_id: string;
  module_permission_id: string;
}
