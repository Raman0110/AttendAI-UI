import { useState, useMemo } from "react";
import { useMyAttendance } from "@/hooks/queries/useAttendance";
import { useSubjects } from "@/hooks/queries/useSubjects";
import { useStudentDashboard } from "@/hooks/queries/useDashboard";
import PageHeader from "@/components/atoms/common/PageHeader";
import StatsCard from "@/components/molecules/StatsCard";
import Loader from "@/components/atoms/common/Loader";
import EmptyState from "@/components/atoms/common/EmptyState";
import StatusTag from "@/components/atoms/common/StatusTag";
import { Select, DatePicker, Table, Tag } from "antd";
import { CalendarRange, BookOpen, UserCheck, UserX, Clock, Shield } from "lucide-react";
import dayjs, { Dayjs } from "dayjs";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const { RangePicker } = DatePicker;

const StudentAttendanceHistoryPage = () => {
  const [subjectId, setSubjectId] = useState<string | undefined>(undefined);
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(() => {
    const end = dayjs();
    const start = end.subtract(29, "day");
    return [start, end];
  });

  const startDate = dateRange?.[0]?.format("YYYY-MM-DD");
  const endDate = dateRange?.[1]?.format("YYYY-MM-DD");

  const { data: subjectsRes } = useSubjects();
  const subjects = (subjectsRes as any)?.data ?? [];

  const { data: summaryRes, isLoading: summaryLoading } = useStudentDashboard({ start_date: startDate, end_date: endDate });
  const summary = (summaryRes as any)?.data;

  // For subject breakdown, we use filtered summary? Use same hook with subject filter via custom
  // For table, use my attendance with filters
  const { data: myRes, isLoading } = useMyAttendance({ start_date: startDate, end_date: endDate, subject_id: subjectId, status, limit: 100 });
  const records = (myRes as any)?.data ?? [];

  const filteredSummary = useMemo(() => {
    if (!subjectId && !status) return summary;
    // When subject/status filtered, compute from records
    const total = records.length;
    const present = records.filter((r: any) => r.status === "present").length;
    const late = records.filter((r: any) => r.status === "late").length;
    const absent = records.filter((r: any) => r.status === "absent").length;
    const pct = total ? Math.round(((present + late) / total) * 100) : 0;
    return { ...summary, total_classes: total, present, late, absent, attendance_percentage: total ? pct : 0 };
  }, [summary, records, subjectId, status]);

  const pieData = useMemo(() => {
    const s = filteredSummary || summary;
    if (!s) return [];
    return [
      { name: "Present", value: s.present || 0, color: "#10b981" },
      { name: "Late", value: s.late || 0, color: "#f59e0b" },
      { name: "Absent", value: s.absent || 0, color: "#ef4444" },
    ].filter((d) => d.value > 0);
  }, [filteredSummary, summary]);

  const columns = [
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (v: string) => <span className="text-sm font-medium">{v}</span>,
      sorter: (a: any, b: any) => a.date.localeCompare(b.date),
    },
    {
      title: "Subject",
      dataIndex: "subject_name",
      key: "subject_name",
      render: (v: string, r: any) => <span className="text-sm">{v || r.subject_id?.slice(0, 8)}</span>,
    },
    {
      title: "Time",
      dataIndex: "time",
      key: "time",
      render: (v: string) => <span className="text-sm text-text-muted">{v ? v.slice(0, 5) : "—"}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (v: string) => <StatusTag status={v} />,
      filters: [
        { text: "Present", value: "present" },
        { text: "Late", value: "late" },
        { text: "Absent", value: "absent" },
      ],
      onFilter: (value: any, record: any) => record.status === value,
    },
    {
      title: "Confidence",
      dataIndex: "confidence",
      key: "confidence",
      render: (v: number) => (v != null ? <Tag color="blue">{(v * 100).toFixed(1)}%</Tag> : "—"),
    },
  ];

  if (summaryLoading) return <Loader />;

  return (
    <div>
      <PageHeader title="My Attendance History" subtitle="View your personal attendance records and performance" />

      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Select
          placeholder="Subject"
          allowClear
          style={{ width: 220 }}
          value={subjectId}
          onChange={setSubjectId}
          options={subjects.map((s: any) => ({ label: `${s.name} (${s.code})`, value: s.id }))}
        />
        <Select
          placeholder="Status"
          allowClear
          style={{ width: 160 }}
          value={status}
          onChange={setStatus}
          options={[
            { label: "Present", value: "present" },
            { label: "Late", value: "late" },
            { label: "Absent", value: "absent" },
          ]}
        />
        <RangePicker
          value={dateRange}
          onChange={(dates) => setDateRange(dates as [Dayjs, Dayjs] | null)}
          disabledDate={(current) => current && current.isAfter(dayjs(), "day")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatsCard title="Total Classes" value={filteredSummary?.total_classes ?? 0} icon={<BookOpen size={20} />} color="from-indigo-500 to-purple-600" />
        <StatsCard title="Present" value={filteredSummary?.present ?? 0} icon={<UserCheck size={20} />} color="from-emerald-500 to-teal-600" />
        <StatsCard title="Late" value={filteredSummary?.late ?? 0} icon={<Clock size={20} />} color="from-amber-500 to-orange-600" />
        <StatsCard title="Absent" value={filteredSummary?.absent ?? 0} icon={<UserX size={20} />} color="from-rose-500 to-pink-600" />
        <StatsCard title="Attendance %" value={filteredSummary?.attendance_percentage != null ? `${filteredSummary.attendance_percentage}%` : "—"} icon={<Shield size={20} />} color="from-amber-500 to-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-surface rounded-2xl border border-border-main p-5 lg:p-6 shadow-sm">
          <h3 className="text-base font-semibold text-text-main mb-5 flex items-center gap-2"><CalendarRange size={16} className="text-text-muted" /> Attendance Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState title="No data" description="No attendance for selected filters." />
          )}
        </div>
        <div className="bg-surface rounded-2xl border border-border-main p-5 lg:p-6 shadow-sm">
          <h3 className="text-base font-semibold text-text-main mb-5 flex items-center gap-2"><BookOpen size={16} className="text-text-muted" /> Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-text-muted">Total Classes</span><span className="font-semibold">{filteredSummary?.total_classes ?? 0}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Present</span><span className="font-semibold text-emerald-600">{filteredSummary?.present ?? 0}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Late</span><span className="font-semibold text-amber-600">{filteredSummary?.late ?? 0}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Absent</span><span className="font-semibold text-red-500">{filteredSummary?.absent ?? 0}</span></div>
            <div className="flex justify-between border-t pt-3"><span className="text-text-main font-medium">Attendance Rate</span><span className="font-bold text-indigo-600">{filteredSummary?.attendance_percentage ?? 0}%</span></div>
            <p className="text-xs text-text-muted">Late counted as present. Period: {startDate} to {endDate}</p>
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border-main flex items-center justify-between">
          <h3 className="text-sm font-semibold text-text-main">Detailed Records ({records.length})</h3>
          <span className="text-xs text-text-muted">{startDate} to {endDate}</span>
        </div>
        {isLoading ? (
          <div className="text-center py-16 text-text-muted">Loading...</div>
        ) : records.length === 0 ? (
          <EmptyState title="No records" description="No attendance found for selected filters." />
        ) : (
          <Table columns={columns as any} dataSource={records} rowKey="id" pagination={{ pageSize: 10 }} />
        )}
      </div>
    </div>
  );
};

export default StudentAttendanceHistoryPage;
