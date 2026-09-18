import { useQuery } from "@tanstack/react-query";
import { getAuditLogsApi, getAuditLogByIdApi } from "@/api/auditLogs";

export const auditLogsKeys = {
  all: ["audit-logs"] as const,
  list: (params?: Record<string, unknown>) => ["audit-logs", "list", params] as const,
  detail: (id: string) => ["audit-logs", "detail", id] as const,
};

export function useAuditLogs(params?: { actor_id?: string; action?: string; entity_type?: string; start_date?: string; end_date?: string; search?: string; skip?: number; limit?: number }) {
  return useQuery({ queryKey: auditLogsKeys.list(params as any), queryFn: () => getAuditLogsApi(params), staleTime: 30000 });
}

export function useAuditLog(id: string) {
  return useQuery({ queryKey: auditLogsKeys.detail(id), queryFn: () => getAuditLogByIdApi(id), enabled: !!id });
}
