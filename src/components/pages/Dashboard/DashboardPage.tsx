import { useState } from "react";
import { useAdminDashboard, useTeacherDashboard, useStudentDashboard, useMLAtRisk, useAdminOverview } from "@/hooks/queries/useDashboard";
import { useAuthStore } from "@/stores/authStore";
import { usePrograms } from "@/hooks/queries/usePrograms";
import { useSemesters } from "@/hooks/queries/useSemesters";
import { useSubjects } from "@/hooks/queries/useSubjects";
import { useTeacherAssignments } from "@/hooks/queries/useTeacherAssignments";
import PageHeader from "@/components/atoms/common/PageHeader";
import StatsCard from "@/components/molecules/StatsCard";
import Loader from "@/components/atoms/common/Loader";
import EmptyState from "@/components/atoms/common/EmptyState";
import StatusTag from "@/components/atoms/common/StatusTag";
import { Users, UserCheck, UserX, Shield, Clock, BookOpen, AlertTriangle, Download, Filter } from "lucide-react";
import { formatDateTime } from "@/utils/formatDate";
import { Select, DatePicker, Button, Table, Tag, Checkbox } from "antd";
import dayjs from "dayjs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from "recharts";
import { exportDashboardApi, exportDashboardBlobApi } from "@/api/dashboard";
import type { DashboardFilters } from "@/types/dashboard";
import { toast } from "sonner";

const { RangePicker } = DatePicker;

const FilterBar = ({ filters, setFilters, onExport, exportFormat, setExportFormat, exportLimit, setExportLimit, includeCharts, setIncludeCharts, exporting }: { filters: DashboardFilters; setFilters: (f: DashboardFilters) => void; onExport: () => void; exportFormat: string; setExportFormat: (v: string) => void; exportLimit: string; setExportLimit: (v: string) => void; includeCharts: boolean; setIncludeCharts: (v: boolean) => void; exporting: boolean }) => {
  const { data: progRes } = usePrograms();
  const { data: semRes } = useSemesters();
  const { data: subjRes } = useSubjects();
  const user = useAuthStore((s) => s.user);
  const role = user?.role;
  // For teacher, only show assigned programs/semesters/subjects
  const { data: assignRes } = useTeacherAssignments(user?.id || "");
  const assignments = (assignRes as any)?.data ?? [];
  let programs = (progRes as any)?.data ?? [];
  let semesters = (semRes as any)?.data ?? [];
  let subjects = (subjRes as any)?.data ?? [];
  if (role === "teacher" && assignments.length > 0) {
    const progIds = new Set(assignments.map((a: any) => a.program_id));
    const semIds = new Set(assignments.map((a: any) => a.semester_id));
    const subjIds = new Set(assignments.map((a: any) => a.subject_id));
    programs = programs.filter((p: any) => progIds.has(p.id));
    semesters = semesters.filter((s: any) => semIds.has(s.id));
    subjects = subjects.filter((s: any) => subjIds.has(s.id));
  }

  return (
    <div className="bg-surface rounded-2xl border border-border-main p-4 mb-6 shadow-sm flex flex-wrap gap-3 items-end">
      <div className="flex items-center gap-2 text-sm font-medium text-text-main"><Filter size={16} /> Filters</div>
      <Select
        placeholder="Program"
        allowClear
        style={{ minWidth: 160 }}
        value={filters.program_id || undefined}
        onChange={(v) => setFilters({ ...filters, program_id: v })}
        options={programs.map((p: any) => ({ label: p.name, value: p.id }))}
      />
      <Select
        placeholder="Semester"
        allowClear
        style={{ minWidth: 160 }}
        value={filters.semester_id || undefined}
        onChange={(v) => setFilters({ ...filters, semester_id: v })}
        options={semesters.map((s: any) => ({ label: s.name, value: s.id }))}
      />
      <Select
        placeholder="Subject"
        allowClear
        style={{ minWidth: 180 }}
        value={filters.subject_id || undefined}
        onChange={(v) => setFilters({ ...filters, subject_id: v })}
        options={subjects.map((s: any) => ({ label: s.name, value: s.id }))}
      />
      <RangePicker
        value={filters.start_date && filters.end_date ? [dayjs(filters.start_date), dayjs(filters.end_date)] : null}
        onChange={(vals) => {
          if (vals && vals[0] && vals[1]) {
            setFilters({ ...filters, start_date: vals[0].format("YYYY-MM-DD"), end_date: vals[1].format("YYYY-MM-DD") });
          } else {
            const { start_date: _s, end_date: _e, ...rest } = filters;
            setFilters(rest);
          }
        }}
      />
      <Button onClick={() => setFilters({})}>Clear</Button>
      <div className="flex items-center gap-2 ml-auto flex-wrap border-l border-border-main pl-3">
        <Select value={exportFormat} onChange={setExportFormat} style={{ width: 110 }} options={[{ label: "Excel", value: "xlsx" }, { label: "PDF", value: "pdf" }, { label: "CSV", value: "csv" }, { label: "JSON", value: "json" }]} />
        <Select value={exportLimit} onChange={setExportLimit} style={{ width: 90 }} options={[{ label: "50", value: "50" }, { label: "100", value: "100" }, { label: "All", value: "All" }]} placeholder="Limit" />
        <Checkbox checked={includeCharts} onChange={(e) => setIncludeCharts(e.target.checked)} className="text-sm text-text-muted">Charts</Checkbox>
        <Button type="primary" icon={<Download size={16} />} onClick={onExport} loading={exporting}>Download</Button>
      </div>
    </div>
  );
};

const TrendsChart = ({ data }: { data: any[] }) => {
  if (!data || data.length === 0) return <EmptyState title="No trend data" description="Select a date range to see trends." />;
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="present" stroke="#10b981" strokeWidth={2} dot={false} name="Present" />
        <Line type="monotone" dataKey="late" stroke="#f59e0b" strokeWidth={2} dot={false} name="Late" />
        <Line type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={2} dot={false} name="Absent" />
      </LineChart>
    </ResponsiveContainer>
  );
};

const SubjectChart = ({ data }: { data: any[] }) => {
  if (!data || data.length === 0) return <EmptyState title="No subject data" description="No attendance per subject." />;
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="subject_name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={60} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="present" stackId="a" fill="#10b981" name="Present" />
        <Bar dataKey="late" stackId="a" fill="#f59e0b" name="Late" />
        <Bar dataKey="absent" stackId="a" fill="#ef4444" name="Absent" />
      </BarChart>
    </ResponsiveContainer>
  );
};

const AdminDashboard = () => {
  const { data: res, isLoading } = useAdminOverview();
  const summary = res?.data as any;
  if (isLoading) return <Loader />;
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Students" value={summary?.total_students ?? 0} icon={<Users size={20} />} color="from-indigo-500 to-purple-600" />
        <StatsCard title="Total Teachers" value={summary?.total_teachers ?? 0} icon={<BookOpen size={20} />} color="from-emerald-500 to-teal-600" />
        <StatsCard title="Programs" value={summary?.total_programs ?? 0} icon={<Shield size={20} />} color="from-amber-500 to-orange-600" />
        <StatsCard title="Subjects" value={summary?.total_subjects ?? 0} icon={<BookOpen size={20} />} color="from-rose-500 to-pink-600" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Enrolled Faces" value={summary?.total_enrolled_faces ?? 0} icon={<UserCheck size={20} />} color="from-indigo-500 to-purple-600" />
        <StatsCard title="Total Sessions" value={summary?.total_sessions ?? 0} icon={<Clock size={20} />} color="from-emerald-500 to-teal-600" />
        <StatsCard title="Semesters" value={summary?.total_semesters ?? 0} icon={<Shield size={20} />} color="from-amber-500 to-orange-600" />
        <StatsCard title="Roles" value={summary?.total_roles ?? 0} icon={<Shield size={20} />} color="from-amber-500 to-orange-600" />
      </div>
    </>
  );
};

const MLAtRiskSection = ({ filters }: { filters: DashboardFilters }) => {
  const { data: mlRes, isLoading } = useMLAtRisk(filters);
  return (
    <div className="bg-surface rounded-2xl border border-border-main p-5 lg:p-6 shadow-sm mt-6">
      <h3 className="text-base font-semibold text-text-main mb-5 flex items-center gap-2"><AlertTriangle size={16} className="text-red-500" /> High Risk Students</h3>
      {isLoading ? <Loader /> : mlRes?.data && mlRes.data.length > 0 ? (
        <Table
          dataSource={(mlRes.data as any).filter((r: any) => r.risk_label === "at-risk").slice(0, 5)}
          rowKey="user_id"
          pagination={false}
          size="small"
          columns={[
            { title: "Student", dataIndex: "user_name", key: "name" },
            { title: "Attendance", dataIndex: "percentage", key: "pct", render: (v: number) => `${v}%` },
            { title: "Risk Level", dataIndex: "risk_score", key: "risk", render: (v: number) => {
                const level = v >= 0.7 ? "High" : v >= 0.5 ? "Medium" : "Low";
                const color = v >= 0.7 ? "red" : v >= 0.5 ? "orange" : "green";
                return <Tag color={color}>{level} ({v})</Tag>;
              } },
          ]}
        />
      ) : <EmptyState title="No high risk students" description="All students are performing well. Predictions update automatically." />}
      <p className="text-xs text-text-muted mt-3">Predictions based on attendance patterns to help teachers support students early.</p>
    </div>
  );
};

const TeacherDashboard = ({ filters }: { filters: DashboardFilters }) => {
  const { data: res, isLoading } = useTeacherDashboard(filters);
  const s = res?.data;
  if (isLoading) return <Loader />;
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatsCard title="My Students" value={s?.total_students ?? 0} icon={<Users size={20} />} color="from-indigo-500 to-purple-600" />
        <StatsCard title="Present Today" value={s?.today_present ?? 0} icon={<UserCheck size={20} />} color="from-emerald-500 to-teal-600" />
        <StatsCard title="Late Today" value={s?.today_late ?? 0} icon={<Clock size={20} />} color="from-amber-500 to-orange-600" />
        <StatsCard title="Absent Today" value={s?.today_absent ?? 0} icon={<UserX size={20} />} color="from-rose-500 to-pink-600" />
        <StatsCard title="Attendance %" value={s?.attendance_percentage != null ? `${s.attendance_percentage}%` : "—"} icon={<Shield size={20} />} color="from-amber-500 to-orange-600" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-surface rounded-2xl border border-border-main p-5 lg:p-6 shadow-sm">
          <h3 className="text-base font-semibold text-text-main mb-5">Attendance Trend</h3>
          <TrendsChart data={s?.attendance_by_day ?? []} />
        </div>
        <div className="bg-surface rounded-2xl border border-border-main p-5 lg:p-6 shadow-sm">
          <h3 className="text-base font-semibold text-text-main mb-5">Subject Breakdown</h3>
          <SubjectChart data={s?.subject_breakdown ?? []} />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface rounded-2xl border border-border-main p-5 lg:p-6 shadow-sm">
          <h3 className="text-base font-semibold text-text-main mb-5 flex items-center gap-2"><Clock size={16} className="text-text-muted" /> Recent Attendance</h3>
          {s?.recent_attendance && s.recent_attendance.length > 0 ? (
            <div className="space-y-1">
              {s.recent_attendance.slice(0, 5).map((record) => (
                <div key={record.id} className="flex items-center justify-between py-3 px-3 rounded-xl hover:bg-bg-app transition-colors -mx-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-xs font-bold text-indigo-700">{(record.user_name || "?").charAt(0).toUpperCase()}</div>
                    <div><p className="text-sm font-medium text-text-main">{record.user_name || "Unknown"}</p><p className="text-xs text-text-muted">{formatDateTime(record.timestamp)}</p></div>
                  </div>
                  <StatusTag status={record.status} />
                </div>
              ))}
            </div>
          ) : <EmptyState title="No recent activity" description="Attendance records will appear here." />}
        </div>
        <div className="bg-surface rounded-2xl border border-border-main p-5 lg:p-6 shadow-sm">
          <h3 className="text-base font-semibold text-text-main mb-5 flex items-center gap-2"><AlertTriangle size={16} className="text-amber-500" /> At-Risk Students</h3>
          {s?.at_risk_students && s.at_risk_students.length > 0 ? (
            <Table dataSource={s.at_risk_students} rowKey="user_id" pagination={false} size="small" columns={[{ title: "Student", dataIndex: "user_name" }, { title: "Present", dataIndex: "present" }, { title: "%", dataIndex: "percentage", render: (v: number) => <Tag color={v < 75 ? "red" : "orange"}>{v}%</Tag> }]} />
          ) : <EmptyState title="No at-risk students" description="No at-risk (no classes in range - select wider dates or end a session)." />}
        </div>
      </div>
      <MLAtRiskSection filters={filters} />
    </>
  );
};

const StudentDashboard = ({ filters }: { filters: DashboardFilters }) => {
  const { data: res, isLoading } = useStudentDashboard({ start_date: filters.start_date, end_date: filters.end_date });
  const s = res?.data;
  if (isLoading) return <Loader />;
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Classes" value={s?.total_classes ?? 0} icon={<BookOpen size={20} />} color="from-indigo-500 to-purple-600" />
        <StatsCard title="Present" value={s?.present ?? 0} icon={<UserCheck size={20} />} color="from-emerald-500 to-teal-600" />
        <StatsCard title="Late" value={(s as any)?.late ?? 0} icon={<Clock size={20} />} color="from-amber-500 to-orange-600" />
        <StatsCard title="Absent" value={s?.absent ?? 0} icon={<UserX size={20} />} color="from-rose-500 to-pink-600" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface rounded-2xl border border-border-main p-5 lg:p-6 shadow-sm">
          <h3 className="text-base font-semibold text-text-main mb-5">My Trend (last 7 days)</h3>
          <TrendsChart data={(s as any)?.attendance_by_day ?? []} />
        </div>
        <div className="bg-surface rounded-2xl border border-border-main p-5 lg:p-6 shadow-sm">
          <h3 className="text-base font-semibold text-text-main mb-5 flex items-center gap-2"><Shield size={16} className="text-text-muted" /> Attendance Rate</h3>
          <div className="text-4xl font-bold text-indigo-600">{s?.attendance_percentage != null ? `${s.attendance_percentage}%` : "—"}</div>
          <p className="text-sm text-text-muted mt-2">Late counted as present</p>
        </div>
      </div>
    </>
  );
};

const DashboardPage = () => {
  const user = useAuthStore((s) => s.user);
  const role = user?.role;
  const [filters, setFilters] = useState<DashboardFilters>({});
  const [exportFormat, setExportFormat] = useState<string>("xlsx");
  const [exportLimit, setExportLimit] = useState<string>("100");
  const [includeCharts, setIncludeCharts] = useState<boolean>(true);
  const [exporting, setExporting] = useState(false);
  const handleExport = async () => {
    setExporting(true);
    try {
      const limit = exportLimit === "All" ? 500 : parseInt(exportLimit, 10);
      if (exportFormat === "xlsx" || exportFormat === "pdf") {
        const blob = await exportDashboardBlobApi({ ...filters, format: exportFormat as any, limit, include_charts: includeCharts } as any);
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        const ext = exportFormat === "xlsx" ? "xlsx" : "pdf";
        a.download = `AttendAI_Dashboard_${dayjs().format("YYYY-MM-DD")}.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success(`${exportFormat.toUpperCase()} downloaded`);
      } else {
        const r = await exportDashboardApi({ ...filters, format: exportFormat as any, limit } as any);
        if (exportFormat === "csv") {
          const csv = (r.data as any)?.csv;
          if (csv) {
            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = `dashboard-${dayjs().format("YYYY-MM-DD")}.csv`; a.click();
            URL.revokeObjectURL(url);
          }
        } else {
          const jsonStr = JSON.stringify((r.data as any)?.json ?? r.data, null, 2);
          const blob = new Blob([jsonStr], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url; a.download = `dashboard-${dayjs().format("YYYY-MM-DD")}.json`; a.click();
          URL.revokeObjectURL(url);
        }
      }
    } catch { toast.error("Export failed"); }
    finally { setExporting(false); }
  };
  const showFilters = role === "teacher" || role === "supervisor" || role === "coordinator";
  return (
    <div>
      <PageHeader title="Dashboard" subtitle={role === "admin" ? "System overview" : "Overview of your attendance system"} />
      {showFilters && <FilterBar filters={filters} setFilters={setFilters} onExport={handleExport} exportFormat={exportFormat} setExportFormat={setExportFormat} exportLimit={exportLimit} setExportLimit={setExportLimit} includeCharts={includeCharts} setIncludeCharts={setIncludeCharts} exporting={exporting} />}
      {role === "admin" && <AdminDashboard />}
      {(role === "teacher" || role === "supervisor" || role === "coordinator") && <TeacherDashboard filters={filters} />}
      {role === "student" && <StudentDashboard filters={filters} />}
      {!role && <Loader />}
    </div>
  );
};

export default DashboardPage;
