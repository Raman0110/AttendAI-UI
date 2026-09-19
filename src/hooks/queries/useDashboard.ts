import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getDashboardSummaryApi,
  getTeacherDashboardSummaryApi,
  getStudentDashboardSummaryApi,
  getAdminOverviewApi,
  getMLAtRiskApi,
} from "@/api/dashboard";
import type { DashboardFilters } from "@/types/dashboard";
import { useAuthStore } from "@/stores/authStore";

export const dashboardKeys = {
  admin: (filters?: DashboardFilters) => ["dashboard", "admin", filters] as const,
  teacher: (filters?: DashboardFilters) => ["dashboard", "teacher", filters] as const,
  student: (filters?: Pick<DashboardFilters, "start_date" | "end_date">) => ["dashboard", "student", filters] as const,
  mlAtRisk: (filters?: DashboardFilters) => ["dashboard", "mlAtRisk", filters] as const,
  adminOverview: ["dashboard", "adminOverview"] as const,
};

export function useAdminDashboard(filters?: DashboardFilters) {
  const enabled = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: dashboardKeys.admin(filters), queryFn: () => getDashboardSummaryApi(filters), enabled });
}

export function useTeacherDashboard(filters?: DashboardFilters) {
  const enabled = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: dashboardKeys.teacher(filters), queryFn: () => getTeacherDashboardSummaryApi(filters), enabled });
}

export function useStudentDashboard(filters?: Pick<DashboardFilters, "start_date" | "end_date">) {
  const enabled = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: dashboardKeys.student(filters), queryFn: () => getStudentDashboardSummaryApi(filters), enabled });
}

export function useMLAtRisk(filters?: DashboardFilters) {
  const enabled = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: dashboardKeys.mlAtRisk(filters), queryFn: () => getMLAtRiskApi(filters), enabled });
}

export function useAdminOverview() {
  const enabled = useAuthStore((s) => s.isAuthenticated && !s.sessionExpired);
  return useQuery({ queryKey: dashboardKeys.adminOverview, queryFn: getAdminOverviewApi, enabled });
}
