import { useState, useMemo } from "react";
import { useAttendanceSummary } from "@/hooks/queries/useAttendance";
import { useClassSessions, useCreateClassSession, useDeleteClassSession } from "@/hooks/queries/useClassSessions";
import { usePrograms } from "@/hooks/queries/usePrograms";
import { useSemesters } from "@/hooks/queries/useSemesters";
import { useSubjects } from "@/hooks/queries/useSubjects";
import { useTeacherAssignments } from "@/hooks/queries/useTeacherAssignments";
import { useAuthStore } from "@/stores/authStore";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import StatusTag from "@/components/atoms/common/StatusTag";
import EmptyState from "@/components/atoms/common/EmptyState";
import Modal from "@/components/molecules/Modal";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { Select, DatePicker, Button } from "antd";
import FormButton from "@/components/atoms/common/FormButton";
import { CalendarRange, BookOpen, Users, Plus, Download } from "lucide-react";
import dayjs from "dayjs";
import { exportAttendanceHistoryExcelApi } from "@/api/attendance";

import type { AttendanceSummaryStudent } from "@/types/attendance";
import type { Dayjs } from "dayjs";

const { RangePicker } = DatePicker;

const AttendanceHistoryPage = () => {
  const user = useAuthStore((s) => s.user);
  const isTeacher = user?.role === "teacher";

  const { data: programsRes } = usePrograms();
  const programs = programsRes?.data ?? [];
  const { data: semestersRes } = useSemesters();
  const semesters = semestersRes?.data ?? [];
  const { data: subjectsRes } = useSubjects();
  const subjects = subjectsRes?.data ?? [];
  const { data: assignmentsRes } = useTeacherAssignments(isTeacher ? user?.id ?? "" : "");
  const assignments = assignmentsRes?.data ?? [];

  const [selectedProgram, setSelectedProgram] = useState<string | undefined>(undefined);
  const [selectedSemester, setSelectedSemester] = useState<string | undefined>(undefined);
  const [selectedSubject, setSelectedSubject] = useState<string | undefined>(undefined);
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);

  const startDate = dateRange?.[0]?.format("YYYY-MM-DD");
  const endDate = dateRange?.[1]?.format("YYYY-MM-DD");

  const { data: summaryRes, isLoading } = useAttendanceSummary(selectedProgram, selectedSemester, selectedSubject, startDate, endDate);
  const summary = summaryRes?.data;

  const { data: sessionsRes } = useClassSessions(selectedProgram, selectedSemester, startDate, endDate);
  const sessions = sessionsRes?.data ?? [];
  const createSession = useCreateClassSession();
  const deleteSession = useDeleteClassSession();

  const [sessionOpen, setSessionOpen] = useState(false);
  const [sessionDate, setSessionDate] = useState<string>("");
  const [sessionTopic, setSessionTopic] = useState<string>("");

  const [exporting, setExporting] = useState(false);
  const [expandedUser, setExpandedUser] = useState<string | null>(null);

  const teacherAssignedProgramIds = useMemo(
    () => (isTeacher ? new Set(assignments.map((a) => a.program_id)) : null),
    [assignments, isTeacher],
  );
  const teacherAssignedSemesterIds = useMemo(() => {
    if (!isTeacher) return null;
    if (!selectedProgram) return new Set(assignments.map((a) => a.semester_id));
    return new Set(assignments.filter((a) => a.program_id === selectedProgram).map((a) => a.semester_id));
  }, [assignments, selectedProgram, isTeacher]);
  const teacherAssignedSubjectIds = useMemo(() => {
    if (!isTeacher) return null;
    if (!selectedProgram || !selectedSemester) return new Set(assignments.map((a) => a.subject_id));
    return new Set(assignments.filter((a) => a.program_id === selectedProgram && a.semester_id === selectedSemester).map((a) => a.subject_id));
  }, [assignments, selectedProgram, selectedSemester, isTeacher]);

  const programOptions = isTeacher && teacherAssignedProgramIds
    ? programs.filter((p) => teacherAssignedProgramIds.has(p.id))
    : programs;
  const semesterOptions = isTeacher && teacherAssignedSemesterIds
    ? semesters.filter((s) => teacherAssignedSemesterIds.has(s.id))
    : semesters;
  const subjectOptions = isTeacher && teacherAssignedSubjectIds
    ? subjects.filter((s) => teacherAssignedSubjectIds.has(s.id))
    : subjects;

  const canLoad = selectedProgram && selectedSemester && selectedSubject && startDate && endDate;

  const handleAddSession = async () => {
    if (!selectedProgram || !selectedSemester || !sessionDate) return;
    try {
      await createSession.mutateAsync({
        program_id: selectedProgram,
        semester_id: selectedSemester,
        date: sessionDate,
        topic: sessionTopic || null,
      });
      notifySuccess("Session added");
      setSessionDate("");
      setSessionTopic("");
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const handleDeleteSession = async (id: string) => {
    try {
      await deleteSession.mutateAsync(id);
      notifySuccess("Session deleted");
    } catch (error) { notifyError(getErrorMessage(error)); }
  };

  const handleExportExcel = async () => {
    if (!selectedProgram || !selectedSemester || !selectedSubject || !startDate || !endDate) {
      notifyError("Select program, semester, subject and date range to export");
      return;
    }
    setExporting(true);
    try {
      const blob = await exportAttendanceHistoryExcelApi({
        program_id: selectedProgram,
        semester_id: selectedSemester,
        subject_id: selectedSubject,
        start_date: startDate,
        end_date: endDate,
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `AttendAI_Attendance_${selectedProgram.slice(0,8)}_${startDate}_to_${endDate}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      notifySuccess("Excel downloaded");
    } catch (error) {
      notifyError(getErrorMessage(error));
    } finally {
      setExporting(false);
    }
  };

  const columns = [
    {
      title: "Student",
      dataIndex: "user_name",
      key: "user_name",
      sortable: true,
      render: (name: string | null, record: AttendanceSummaryStudent) => (
        <button
          className="flex items-center gap-2.5 text-sm font-medium text-text-main hover:text-indigo-600 cursor-pointer"
          onClick={() => setExpandedUser(expandedUser === record.user_id ? null : record.user_id)}
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-[10px] font-bold text-indigo-700">
            {(name || "?").charAt(0).toUpperCase()}
          </div>
          {name || record.user_id.slice(0, 8)}
        </button>
      ),
    },
    {
      title: "Total Days",
      dataIndex: "total_days",
      key: "total_days",
      sortable: true,
      render: (v: number) => <span className="text-sm text-text-main font-medium">{v}</span>,
    },
    {
      title: "Present",
      dataIndex: "present_days",
      key: "present_days",
      sortable: true,
      render: (v: number) => <span className="text-sm text-emerald-600 font-medium">{v}</span>,
    },
    {
      title: "Late",
      dataIndex: "late_days",
      key: "late_days",
      sortable: true,
      render: (v: number) => <span className="text-sm text-amber-600 font-medium">{v}</span>,
    },
    {
      title: "Absent",
      dataIndex: "absent_days",
      key: "absent_days",
      sortable: true,
      render: (v: number) => <span className="text-sm text-red-500 font-medium">{v}</span>,
    },
    {
      title: "Percentage",
      dataIndex: "percentage",
      key: "percentage",
      sortable: true,
      render: (v: number) => {
        const color = v >= 75 ? "text-emerald-600" : v >= 50 ? "text-amber-600" : "text-red-500";
        return (
          <div className="flex items-center gap-2">
            <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${v >= 75 ? "bg-emerald-500" : v >= 50 ? "bg-amber-500" : "bg-red-500"}`}
                style={{ width: `${Math.min(v, 100)}%` }}
              />
            </div>
            <span className={`text-sm font-semibold ${color}`}>{v}%</span>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Attendance History"
        subtitle="View attendance records and percentages by program and semester"
        extra={
          <div className="flex items-center gap-2">
            {isTeacher && (
              <FormButton
                variant="primary"
                icon={<Download size={16} />}
                onClick={handleExportExcel}
                loading={exporting}
                disabled={!canLoad}
                title={!canLoad ? "Select program, semester, subject and date range to export" : "Download Excel for students"}
              >
                Export Excel
              </FormButton>
            )}
            <FormButton variant="outline" icon={<BookOpen size={16} />} onClick={() => setSessionOpen(true)}>
              Manage Sessions
            </FormButton>
          </div>
        }
      />

      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Select
          placeholder="Program"
          allowClear
          style={{ width: 200 }}
          value={selectedProgram}
          onChange={(val) => { setSelectedProgram(val); setSelectedSemester(undefined); setSelectedSubject(undefined); }}
          options={programOptions.map((p) => ({ label: p.name, value: p.id }))}
        />
        <Select
          placeholder="Semester"
          allowClear
          style={{ width: 200 }}
          value={selectedSemester}
          onChange={(val) => { setSelectedSemester(val); setSelectedSubject(undefined); }}
          options={semesterOptions.map((s) => ({ label: s.name, value: s.id }))}
        />
        <Select
          placeholder="Subject"
          allowClear
          style={{ width: 200 }}
          value={selectedSubject}
          onChange={setSelectedSubject}
          options={subjectOptions.map((s) => ({ label: `${s.name} (${s.code})`, value: s.id }))}
        />
        <RangePicker
          value={dateRange}
          onChange={(dates) => setDateRange(dates as [Dayjs, Dayjs] | null)}
          disabledDate={(current) => current && current.isAfter(dayjs(), "day")}
        />
      </div>

      {!canLoad ? (
        <EmptyState title="Select Filters" description="Choose program, semester, subject, and date range to view attendance history." />
      ) : isLoading ? (
        <div className="text-center py-16 text-text-muted">Loading attendance history...</div>
      ) : summary && summary.students.length === 0 ? (
        <EmptyState title="No Data" description="No attendance records found for the selected filters." />
      ) : summary ? (
        <div>
          <div className="bg-surface rounded-2xl border border-border-main shadow-sm p-4 mb-4">
            <div className="flex items-center gap-6 text-sm text-text-muted">
              <span><strong className="text-text-main">{summary.program_name || "—"}</strong> &middot; {summary.semester_name || "—"} &middot; {summary.subject_name || "—"}</span>
              <span><CalendarRange size={14} className="inline" /> {summary.start_date} to {summary.end_date}</span>
              <span><Users size={14} className="inline" /> {summary.students.length} students</span>
              <span><BookOpen size={14} className="inline" /> {summary.total_class_days} class days</span>
            </div>
          </div>
          <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
            <Table<AttendanceSummaryStudent> columns={columns} data={summary.students} rowKey="user_id" pagination={false} />
          </div>
        </div>
      ) : null}

      <Modal open={sessionOpen} onClose={() => setSessionOpen(false)} title="Manage Class Sessions" width={560}>
        <div className="space-y-4 py-2">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium text-text-main mb-1">Date</label>
              <DatePicker
                className="w-full"
                value={sessionDate ? dayjs(sessionDate) : null}
                onChange={(d) => setSessionDate(d ? d.format("YYYY-MM-DD") : "")}
              />
            </div>
            <div className="flex-[2]">
              <label className="block text-sm font-medium text-text-main mb-1">Topic</label>
              <input
                className="w-full border border-border-main rounded-xl px-3 py-1.5 text-sm outline-none focus:border-indigo-400"
                value={sessionTopic}
                onChange={(e) => setSessionTopic(e.target.value)}
                placeholder="e.g. Chapter 5: Linear Algebra"
              />
            </div>
            <FormButton variant="primary" icon={<Plus size={16} />} onClick={handleAddSession} loading={createSession.isPending}>
              Add
            </FormButton>
          </div>

          <div className="max-h-64 overflow-y-auto space-y-2">
            {sessions.length === 0 ? (
              <p className="text-sm text-text-muted text-center py-4">No sessions created yet.</p>
            ) : (
              sessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between px-3 py-2 bg-bg-app rounded-xl text-sm">
                  <div className="flex items-center gap-3">
                    <span className="text-text-main font-medium">{s.date}</span>
                    {s.topic && <span className="text-text-muted">{s.topic}</span>}
                  </div>
                  <button
                    className="text-red-400 hover:text-red-600 text-xs font-medium"
                    onClick={() => handleDeleteSession(s.id)}
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AttendanceHistoryPage;