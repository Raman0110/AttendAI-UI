import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getDashboardSummaryApi,
  getTeacherDashboardSummaryApi,
  getStudentDashboardSummaryApi,
  getAdminOverviewApi,
  getDashboardTrendsApi,
  getDashboardSubjectBreakdownApi,
  getDashboardStudentRankingApi,
  getMLAtRiskApi,
  trainMLApi,
} from "@/api/dashboard";
import type { DashboardFilters } from "@/types/dashboard";

export const dashboardKeys = {
  admin: (filters?: DashboardFilters) => ["dashboard", "admin", filters] as const,
  teacher: (filters?: DashboardFilters) => ["dashboard", "teacher", filters] as const,
  student: (filters?: Pick<DashboardFilters, "start_date" | "end_date">) => ["dashboard", "student", filters] as const,
  trends: (filters?: DashboardFilters) => ["dashboard", "trends", filters] as const,
  subjects: (filters?: DashboardFilters) => ["dashboard", "subjects", filters] as const,
  ranking: (filters?: DashboardFilters) => ["dashboard", "ranking", filters] as const,
  mlAtRisk: (filters?: DashboardFilters) => ["dashboard", "mlAtRisk", filters] as const,
  adminOverview: ["dashboard", "adminOverview"] as const,
};

export function useAdminDashboard(filters?: DashboardFilters) {
  return useQuery({ queryKey: dashboardKeys.admin(filters), queryFn: () => getDashboardSummaryApi(filters) });
}

export function useTeacherDashboard(filters?: DashboardFilters) {
  return useQuery({ queryKey: dashboardKeys.teacher(filters), queryFn: () => getTeacherDashboardSummaryApi(filters) });
}

export function useStudentDashboard(filters?: Pick<DashboardFilters, "start_date" | "end_date">) {
  return useQuery({ queryKey: dashboardKeys.student(filters), queryFn: () => getStudentDashboardSummaryApi(filters) });
}

export function useDashboardTrends(filters?: DashboardFilters) {
  return useQuery({ queryKey: dashboardKeys.trends(filters), queryFn: () => getDashboardTrendsApi(filters) });
}

export function useDashboardSubjects(filters?: DashboardFilters) {
  return useQuery({ queryKey: dashboardKeys.subjects(filters), queryFn: () => getDashboardSubjectBreakdownApi(filters) });
}

export function useDashboardRanking(filters?: DashboardFilters) {
  return useQuery({ queryKey: dashboardKeys.ranking(filters), queryFn: () => getDashboardStudentRankingApi({ ...filters, limit: 20 }) });
}

export function useMLAtRisk(filters?: DashboardFilters) {
  return useQuery({ queryKey: dashboardKeys.mlAtRisk(filters), queryFn: () => getMLAtRiskApi(filters) });
}

export function useTrainML() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (filters?: DashboardFilters) => trainMLApi(filters),
    onSuccess: (_data, filters) => qc.invalidateQueries({ queryKey: dashboardKeys.mlAtRisk(filters) }),
  });
}

export function useAdminOverview() {
  return useQuery({ queryKey: dashboardKeys.adminOverview, queryFn: getAdminOverviewApi });
}
