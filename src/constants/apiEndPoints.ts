export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    ME: "/auth/me",
    CHANGE_PASSWORD: "/auth/change-password",
  },
  USERS: {
    BASE: "/auth/users",
    BY_ID: (id: string) => `/auth/users/${id}`,
    ROLES: (id: string) => `/auth/users/${id}/roles`,
    REMOVE_ROLE: (userId: string, roleId: string) => `/auth/users/${userId}/roles/${roleId}`,
  },
  ROLES: {
    BASE: "/auth/roles",
    BY_ID: (id: string) => `/auth/roles/${id}`,
  },
  ATTENDANCE: {
    BASE: "/attendance",
    BY_ID: (id: string) => `/attendance/${id}`,
    BY_USER: (id: string) => `/attendance/user/${id}`,
    MY: "/attendance/my",
    BY_DATE: "/attendance/date",
    BY_RANGE: "/attendance/range",
    MARK: "/attendance/mark",
    SCAN: "/attendance/scan",
    SCAN_BATCH: "/attendance/scan-batch",
    SCAN_BATCH_IMAGES: "/attendance/scan-batch-from-images",
    EXPORT: "/attendance/export",
    SUMMARY: "/attendance/summary",
  },
  FACE_ENCODINGS: {
    BASE: "/face-encodings",
    BY_ID: (id: string) => `/face-encodings/${id}`,
    BY_USER: (id: string) => `/face-encodings/user/${id}`,
    REGISTER_FROM_IMAGE: "/face-encodings/register-from-image",
  },
  PROGRAMS: {
    BASE: "/programs",
    BY_ID: (id: string) => `/programs/${id}`,
    ACTIVE: "/programs/active",
  },
  SEMESTERS: {
    BASE: "/semesters",
    BY_ID: (id: string) => `/semesters/${id}`,
    ACTIVE: "/semesters/active",
  },
  MODULES: {
    BASE: "/modules",
    BY_ID: (id: string) => `/modules/${id}`,
  },
  PERMISSIONS: {
    BASE: "/permissions",
    BY_ID: (id: string) => `/permissions/${id}`,
  },
  MODULE_PERMISSIONS: {
    BASE: "/module-permissions",
    BY_ID: (id: string) => `/module-permissions/${id}`,
    BY_MODULE: (id: string) => `/module-permissions/by-module/${id}`,
  },
  ROLE_MODULE_PERMISSIONS: {
    BASE: "/role-module-permissions",
    BY_ID: (id: string) => `/role-module-permissions/${id}`,
    BY_ROLE: (id: string) => `/role-module-permissions/by-role/${id}`,
  },
  TEACHER_ASSIGNMENTS: {
    BY_TEACHER: (id: string) => `/auth/users/${id}/teacher-assignments`,
    BULK: (id: string) => `/auth/users/${id}/teacher-assignments/bulk`,
    BY_ID: (userId: string, assignmentId: string) => `/auth/users/${userId}/teacher-assignments/${assignmentId}`,
  },
  DASHBOARD: {
    SUMMARY: "/dashboard/summary",
    TEACHER_SUMMARY: "/dashboard/teacher-summary",
    STUDENT_SUMMARY: "/dashboard/student-summary",
    ADMIN_OVERVIEW: "/dashboard/admin-overview",
    TRENDS: "/dashboard/trends",
    SUBJECTS: "/dashboard/subjects",
    STUDENT_RANKING: "/dashboard/students/ranking",
    EXPORT: "/dashboard/export",
    ML_TRAIN: "/dashboard/ml/train",
    ML_AT_RISK: "/dashboard/ml/at-risk",
  },
  CLASS_SESSIONS: {
    BASE: "/class-sessions",
    BY_ID: (id: string) => `/class-sessions/${id}`,
  },
  SUBJECTS: {
    BASE: "/subjects",
    BY_ID: (id: string) => `/subjects/${id}`,
  },
  EMAIL_SETTINGS: {
    BASE: "/email-settings",
    TEST: "/email-settings/test",
  },
  EMAIL_TEMPLATES: {
    BASE: "/email-templates",
    BY_ID: (id: string) => `/email-templates/${id}`,
    SEND: "/email-templates/send",
  },
  NOTICES: {
    SEND: "/notices/send",
  },
  LEAVE: {
    BASE: "/leave",
    MY: "/leave/my",
    PENDING: "/leave/pending",
    REVIEW: (id: string) => `/leave/${id}/review`,
  },
} as const;
