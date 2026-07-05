import type { AuthModule } from "./module";
import type { Permission } from "./permission";

export interface ModulePermission {
  id: string;
  module_id: string;
  permission_id: string;
  module?: AuthModule;
  permission?: Permission;
}

export interface ModulePermissionCreateRequest {
  module_id: string;
  permission_id: string;
}
