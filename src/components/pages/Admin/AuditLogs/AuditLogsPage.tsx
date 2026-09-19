import { useState, useEffect } from "react";
import { Select, DatePicker, Input, Tag, Segmented, Button, Timeline, Modal } from "antd";
import { Search, Download, Eye, ScrollText, FileClock } from "lucide-react";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import EmptyState from "@/components/atoms/common/EmptyState";
import { useAuditLogs } from "@/hooks/queries/useAuditLogs";
import { useUsers } from "@/hooks/queries/useUsers";
import { formatDateTime } from "@/utils/formatDate";
import { exportAuditLogsApi } from "@/api/auditLogs";
import { toast } from "sonner";
import dayjs from "dayjs";

const { RangePicker } = DatePicker;

const ACTION_OPTIONS = [
  { label: "All Actions", value: "" },
  { label: "CREATE", value: "CREATE" },
  { label: "UPDATE", value: "UPDATE" },
  { label: "DELETE", value: "DELETE" },
  { label: "LOGIN", value: "LOGIN" },
  { label: "SCAN", value: "SCAN" },
  { label: "REVIEW", value: "REVIEW" },
  { label: "SEND_NOTICE", value: "SEND_NOTICE" },
];

const ENTITY_OPTIONS = [
  { label: "All Entities", value: "" },
  { label: "user", value: "user" },
  { label: "attendance", value: "attendance" },
  { label: "holiday", value: "holiday" },
  { label: "leave", value: "leave" },
  { label: "notice", value: "notice" },
  { label: "auth", value: "auth" },
];

const actionColor: Record<string, string> = { CREATE: "green", UPDATE: "blue", DELETE: "red", LOGIN: "purple", SCAN: "cyan", REVIEW: "orange", SEND_NOTICE: "geekblue" };

const AuditLogsPage = () => {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [action, setAction] = useState<string | undefined>(undefined);
  const [entityType, setEntityType] = useState<string | undefined>(undefined);
  const [actorId, setActorId] = useState<string | undefined>(undefined);
  const [range, setRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [viewMode, setViewMode] = useState<"table" | "timeline">("table");
  const [detail, setDetail] = useState<any | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data: usersRes } = useUsers({ limit: 100 });
  const users = (usersRes as any)?.data ?? [];

  const params = {
    search: debounced || undefined,
    action: action || undefined,
    entity_type: entityType || undefined,
    actor_id: actorId || undefined,
    start_date: range?.[0]?.format("YYYY-MM-DD"),
    end_date: range?.[1]?.format("YYYY-MM-DD"),
    skip: (page - 1) * pageSize,
    limit: pageSize,
  };

  const { data: logsRes, isLoading } = useAuditLogs(params);
  const logs = (logsRes as any)?.data ?? [];

  const handleExport = async () => {
    try {
      const blob = await exportAuditLogsApi({ ...params, skip: undefined, limit: 500 } as any);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `AttendAI_Audit_${dayjs().format("YYYY-MM-DD")}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Audit CSV downloaded");
    } catch {
      toast.error("Export failed");
    }
  };

  const columns = [
    {
      title: "Time",
      dataIndex: "created_at",
      key: "created_at",
      sortable: true,
      render: (v: string) => <span className="text-xs text-text-muted">{formatDateTime(v)}</span>,
    },
    {
      title: "Actor",
      dataIndex: "actor_name",
      key: "actor_name",
      render: (v: string | null, r: any) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-text-main">{v || r.actor_id?.slice(0, 8) || "-"}</span>
          <span className="text-xs text-text-muted">{r.ip || ""}</span>
        </div>
      ),
    },
    {
      title: "Action",
      dataIndex: "action",
      key: "action",
      render: (v: string) => <Tag color={actionColor[v] || "default"} className="!text-xs !m-0">{v}</Tag>,
    },
    {
      title: "Entity",
      dataIndex: "entity_type",
      key: "entity_type",
      render: (v: string) => <Tag className="!text-xs !m-0">{v}</Tag>,
    },
    {
      title: "Details",
      key: "details",
      render: (_: unknown, r: any) => {
        const after = r.after ? JSON.stringify(r.after).slice(0, 80) : r.before ? JSON.stringify(r.before).slice(0, 80) : "-";
        return <span className="text-xs text-text-muted truncate block max-w-[280px]">{after}</span>;
      },
    },
    {
      title: "",
      key: "actions",
      render: (_: unknown, r: any) => (
        <Button size="small" type="text" icon={<Eye size={14} />} onClick={() => setDetail(r)}>
          View
        </Button>
      ),
    },
  ];

  const timelineItems = logs.map((l: any) => ({
    color: actionColor[l.action] || "gray",
    children: (
      <div className="pb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Tag color={actionColor[l.action] || "default"}>{l.action}</Tag>
          <Tag>{l.entity_type}</Tag>
          <span className="text-sm font-medium text-text-main">{l.actor_name || l.actor_id?.slice(0, 8) || "System"}</span>
          <span className="text-xs text-text-muted">{formatDateTime(l.created_at)}</span>
        </div>
        <p className="text-xs text-text-muted mt-1 truncate">{l.after ? JSON.stringify(l.after).slice(0, 120) : l.before ? JSON.stringify(l.before).slice(0, 120) : "-"}</p>
        <Button size="small" type="link" icon={<Eye size={12} />} onClick={() => setDetail(l)} className="!p-0 !h-auto !text-xs mt-1">View diff</Button>
      </div>
    ),
  }));

  return (
    <div>
      <PageHeader
        title="Audit Log"
        subtitle="Trace who changed what — users, attendance, holidays, leaves, notices (async, never blocks operations)"
        extra={
          <Button icon={<Download size={16} />} onClick={handleExport}>
            Download CSV
          </Button>
        }
      />

      <div className="bg-surface rounded-2xl border border-border-main p-4 mb-6 shadow-sm flex flex-wrap gap-3 items-end">
        <div className="flex items-center gap-2">
          <Segmented value={viewMode} onChange={(v) => setViewMode(v as any)} options={[{ label: "Table", value: "table", icon: <ScrollText size={14} /> }, { label: "Timeline", value: "timeline", icon: <FileClock size={14} /> }]} />
        </div>
        <Select placeholder="Action" allowClear style={{ width: 160 }} value={action} onChange={setAction} options={ACTION_OPTIONS} />
        <Select placeholder="Entity" allowClear style={{ width: 160 }} value={entityType} onChange={setEntityType} options={ENTITY_OPTIONS} />
        <Select placeholder="Actor" allowClear showSearch style={{ width: 200 }} value={actorId} onChange={setActorId} options={users.map((u: any) => ({ label: `${u.full_name || u.username} (${u.username})`, value: u.id }))} filterOption={(input, option) => (option?.label as string).toLowerCase().includes(input.toLowerCase())} />
        <RangePicker value={range} onChange={(v) => setRange(v as any)} />
        <Input.Search placeholder="Search actor/entity..." allowClear value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 220 }} />
      </div>

      <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
        {viewMode === "table" ? (
          <Table columns={columns as any} data={logs} loading={isLoading} rowKey="id" pagination={{ current: page, pageSize, total: logs.length < pageSize ? (page - 1) * pageSize + logs.length : (page + 1) * pageSize, showSizeChanger: true, onChange: (p: number, ps: number) => { setPage(p); setPageSize(ps); } } as any} />
        ) : isLoading ? (
          <div className="p-16 text-center text-text-muted">Loading timeline...</div>
        ) : logs.length === 0 ? (
          <div className="p-12">
            <EmptyState title="No audit logs" description="Actions will appear here once users interact." />
          </div>
        ) : (
          <div className="p-6">
            <Timeline items={timelineItems} />
          </div>
        )}
      </div>

      <Modal open={!!detail} onCancel={() => setDetail(null)} footer={null} title={`${detail?.action} — ${detail?.entity_type}`} width={700}>
        {detail && (
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-text-muted">Actor:</span> <span className="font-medium text-text-main">{detail.actor_name || detail.actor_id || "-"}</span></div>
              <div><span className="text-text-muted">Time:</span> <span>{formatDateTime(detail.created_at)}</span></div>
              <div><span className="text-text-muted">IP:</span> <span>{detail.ip || "-"}</span></div>
              <div className="min-w-0"><span className="text-text-muted">Entity ID:</span> <span className="font-mono text-xs break-all">{detail.entity_id || "-"}</span></div>
              <div className="col-span-2 min-w-0">
                <span className="text-text-muted">User Agent:</span>
                <div className="mt-1 p-2 bg-bg-app rounded-lg border border-border-main text-xs font-mono break-all whitespace-pre-wrap max-h-24 overflow-auto">{detail.user_agent || "-"}</div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-semibold text-text-main mb-2">Before</h4>
                <pre className="bg-bg-app rounded-xl p-3 text-xs overflow-auto max-h-64 border border-border-main">{detail.before ? JSON.stringify(detail.before, null, 2) : "-"}</pre>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-text-main mb-2">After</h4>
                <pre className="bg-bg-app rounded-xl p-3 text-xs overflow-auto max-h-64 border border-border-main">{detail.after ? JSON.stringify(detail.after, null, 2) : "-"}</pre>
              </div>
            </div>
            <p className="text-xs text-text-muted">Redacted fields like password_hash, face encodings are masked as [REDACTED]; emails masked as a***@x.</p>
          </div>
        )}
      </Modal>

      <p className="text-xs text-text-muted mt-4 text-center">Async via FastAPI BackgroundTasks (own DB session, never rolls back attendance). Add RabbitMQ later for durability.</p>
    </div>
  );
};

export default AuditLogsPage;
