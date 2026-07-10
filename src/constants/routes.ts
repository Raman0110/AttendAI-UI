export const ROUTES = {
  LOGIN: "/login",
  REGISTER: "/register",
  DASHBOARD: "/dashboard",
  ATTENDANCE: "/attendance",
  FACE_ENCODING: "/face-encoding",
  ADMIN: {
    USERS: "/admin/users",
    USER_DETAIL: (id: string) => `/admin/users/${id}`,
    ROLES: "/admin/roles",
    PROGRAMS: "/admin/programs",
    SEMESTERS: "/admin/semesters",
    MODULES: "/admin/modules",
    PERMISSIONS: "/admin/permissions",
    MODULE_PERMISSIONS: "/admin/module-permissions",
    ROLE_MODULE_PERMISSIONS: "/admin/role-module-permissions",
    SUBJECTS: "/admin/subjects",
  },
} as const;
