import { useQuery } from "@tanstack/react-query";
import {
  getDashboardSummaryApi,
  getTeacherDashboardSummaryApi,
  getStudentDashboardSummaryApi,
} from "@/api/dashboard";

export const dashboardKeys = {
  admin: ["dashboard", "admin"] as const,
  teacher: ["dashboard", "teacher"] as const,
  student: ["dashboard", "student"] as const,
};

export function useAdminDashboard() {
  return useQuery({ queryKey: dashboardKeys.admin, queryFn: getDashboardSummaryApi });
}

export function useTeacherDashboard() {
  return useQuery({ queryKey: dashboardKeys.teacher, queryFn: getTeacherDashboardSummaryApi });
}

export function useStudentDashboard() {
  return useQuery({ queryKey: dashboardKeys.student, queryFn: getStudentDashboardSummaryApi });
}
