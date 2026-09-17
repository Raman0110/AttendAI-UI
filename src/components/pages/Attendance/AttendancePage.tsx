import { useState, useRef, useCallback, useMemo } from "react";
import { useAttendanceByDate, useMarkAttendance, useScanBatchImages } from "@/hooks/queries/useAttendance";
import { useStartSession, useEndSession } from "@/hooks/queries/useClassSessions";
import { useUsers } from "@/hooks/queries/useUsers";
import { usePrograms } from "@/hooks/queries/usePrograms";
import { useSemesters } from "@/hooks/queries/useSemesters";
import { useSubjects } from "@/hooks/queries/useSubjects";
import { useTeacherAssignments } from "@/hooks/queries/useTeacherAssignments";
import { useHolidays } from "@/hooks/queries/useHolidays";
import { useAuthStore } from "@/stores/authStore";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import StatusTag from "@/components/atoms/common/StatusTag";
import EmptyState from "@/components/atoms/common/EmptyState";
import Modal from "@/components/molecules/Modal";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { Select } from "antd";
import FormButton from "@/components/atoms/common/FormButton";
import {
  Plus, ScanLine, Calendar, UserCheck, Loader2, StopCircle, Camera,
} from "lucide-react";
import { captureFrame } from "@/utils/captureFrame";

import type { AttendanceRecord, ScanMatchResult } from "@/types/attendance";
import dayjs from "dayjs";

const SCAN_INTERVAL_MS = 600;

interface FaceBoxData {
  x: number;
  y: number;
  width: number;
  height: number;
  status: "matched" | "already_marked" | "unrecognized";
  name?: string;
}

const AttendancePage = () => {
  const user = useAuthStore((s) => s.user);
  const isTeacher = user?.role === "teacher";
  const today = dayjs().format("YYYY-MM-DD");

  const { data: usersRes } = useUsers();
  const users = usersRes?.data ?? [];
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

  const { data: recordsRes, isLoading } = useAttendanceByDate(today, selectedProgram, selectedSemester, selectedSubject);
  const records = recordsRes?.data ?? [];
  const markAttendance = useMarkAttendance();
  const { data: holidaysRes } = useHolidays({ program_id: selectedProgram, start_date: today, end_date: today, limit: 10 });
  const isHolidayToday = ((holidaysRes as any)?.data?.length ?? 0) > 0;
  const holidayTitle = isHolidayToday ? ((holidaysRes as any)?.data?.[0]?.title ?? "Holiday") : null;
  const scanBatch = useScanBatchImages();
  const startSession = useStartSession();
  const endSession = useEndSession();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resultsRef = useRef<ScanMatchResult[]>([]);
  const scanningRef = useRef(false);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [markOpen, setMarkOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string | undefined>(undefined);
  const [markProgram, setMarkProgram] = useState<string | undefined>(undefined);
  const [markSemester, setMarkSemester] = useState<string | undefined>(undefined);
  const [markSubject, setMarkSubject] = useState<string | undefined>(undefined);
  const [marking, setMarking] = useState(false);
  const [starting, setStarting] = useState(false);
  const [markStatus, setMarkStatus] = useState<"present" | "absent" | "late">("present");

  const [mode, setMode] = useState<"table" | "scan">("table");
  const [scanActive, setScanActive] = useState(false);
  const [cumulativeResults, setCumulativeResults] = useState<ScanMatchResult[]>([]);
  const [currentBoxes, setCurrentBoxes] = useState<FaceBoxData[]>([]);

  const teacherAssignedProgramIds = useMemo(
    () => (isTeacher ? new Set(assignments.map((a) => a.program_id)) : null),
    [assignments, isTeacher],
  );

  const teacherAssignedSemesterIds = useMemo(() => {
    if (!isTeacher) return null;
    if (!selectedProgram) return new Set(assignments.map((a) => a.semester_id));
    return new Set(
      assignments.filter((a) => a.program_id === selectedProgram).map((a) => a.semester_id),
    );
  }, [assignments, selectedProgram, isTeacher]);

  const teacherAssignedSubjectIds = useMemo(() => {
    if (!isTeacher) return null;
    if (!selectedProgram || !selectedSemester) return new Set(assignments.map((a) => a.subject_id));
    return new Set(
      assignments.filter((a) => a.program_id === selectedProgram && a.semester_id === selectedSemester).map((a) => a.subject_id),
    );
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

  const matched = cumulativeResults.filter((r) => r.status === "matched").length;
  const alreadyMarked = cumulativeResults.filter((r) => r.status === "already_marked").length;
  const unrecognized = cumulativeResults.filter((r) => r.status === "unrecognized").length;
  const notEnrolled = cumulativeResults.filter((r) => r.status === "not_enrolled").length;
  const totalScanned = matched + alreadyMarked + unrecognized + notEnrolled;

  const drawBoxes = useCallback((boxes: FaceBoxData[], video: HTMLVideoElement, canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const displayWidth = video.clientWidth;
    const displayHeight = video.clientHeight;
    canvas.width = displayWidth;
    canvas.height = displayHeight;
    ctx.clearRect(0, 0, displayWidth, displayHeight);

    const scaleX = displayWidth / video.videoWidth;
    const scaleY = displayHeight / video.videoHeight;

    for (const b of boxes) {
      const x = b.x * scaleX;
      const y = b.y * scaleY;
      const w = b.width * scaleX;
      const h = b.height * scaleY;

      let color = "#ef4444";
      let label = "?";
      if (b.status === "matched") { color = "#22c55e"; label = b.name || "✓"; }
      else if (b.status === "already_marked") { color = "#eab308"; label = b.name || "⏺"; }

      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, w, h);

      ctx.fillStyle = color;
      const fontSize = Math.max(12, displayWidth * 0.035);
      ctx.font = `bold ${fontSize}px sans-serif`;
      const textW = ctx.measureText(label).width;
      ctx.fillRect(x, y - fontSize - 6, textW + 8, fontSize + 6);
      ctx.fillStyle = "#fff";
      ctx.fillText(label, x + 4, y - 4);
    }
  }, []);

  const doScan = useCallback(async () => {
    if (scanningRef.current) return;
    if (!selectedProgram || !selectedSemester || !selectedSubject) return;
    scanningRef.current = true;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) { scanningRef.current = false; return; }

    const image = captureFrame(video);
    if (!image) {
      setCurrentBoxes([]);
      drawBoxes([], video, canvas);
      scanningRef.current = false;
      return;
    }

    try {
      const res = await scanBatch.mutateAsync({
        images: [image],
        program_id: selectedProgram,
        semester_id: selectedSemester,
        subject_id: selectedSubject,
      });
      const result = res.data;

      const boxes: FaceBoxData[] = [];
      for (const r of result.results) {
        let status: FaceBoxData["status"] = "unrecognized";
        if (r.status === "matched") status = "matched";
        else if (r.status === "already_marked") status = "already_marked";

        boxes.push({
          x: 0, y: 0, width: 0, height: 0,
          status,
          name: r.user_name || undefined,
        });
      }

      if (boxes.length === 0) {
        setCurrentBoxes([]);
        drawBoxes([], video, canvas);
      } else {
        setCurrentBoxes(boxes);
        drawBoxes(boxes, video, canvas);
      }

      const newResults = result.results.filter((r) => r.status !== "pending");
      resultsRef.current = [...resultsRef.current, ...newResults];
      setCumulativeResults([...resultsRef.current]);
    } catch {
      setCurrentBoxes([]);
      drawBoxes([], video, canvas);
    } finally {
      scanningRef.current = false;
    }
  }, [drawBoxes, scanBatch, selectedProgram, selectedSemester, selectedSubject]);

  const startScan = async () => {
    if (!selectedProgram || !selectedSemester || !selectedSubject) return;
    if (isHolidayToday) { notifyError(`${today} is ${holidayTitle} — attendance disabled`); return; }
    setStarting(true);
    try {
      const res = await startSession.mutateAsync({
        program_id: selectedProgram,
        semester_id: selectedSemester,
        subject_id: selectedSubject,
      });
      setSessionId(res.data.id);
    } catch (err) {
      notifyError(getErrorMessage(err));
      setStarting(false);
      return;
    }
    setStarting(false);
    setMode("scan");
    setScanActive(true);
    setCumulativeResults([]);
    setCurrentBoxes([]);
    resultsRef.current = [];

    await new Promise((r) => setTimeout(r, 50));

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      notifyError("Camera access denied");
      return;
    }

    scanTimerRef.current = setInterval(doScan, SCAN_INTERVAL_MS);
  };

  const stopScanInternal = useCallback(() => {
    if (scanTimerRef.current) {
      clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setScanActive(false);
    setCurrentBoxes([]);
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const endSessionScan = async () => {
    if (sessionId) {
      try {
        await endSession.mutateAsync(sessionId);
      } catch { /* ignore */ }
    }
    setSessionId(null);
    stopScanInternal();
    setMode("table");
  };

  const handleMarkAttendance = async () => {
    if (!selectedUser || !markProgram || !markSemester || !markSubject) return;
    // client-side holiday guard for mark modal program
    if (markProgram) {
      try {
        const res = await import("@/api/holidays").then(m => m.getHolidaysApi({ program_id: markProgram, start_date: today, end_date: today }));
        const list = (res as any)?.data ?? [];
        if ((list?.length ?? 0) > 0) { notifyError(`${today} is holiday for selected program — cannot mark attendance`); return; }
      } catch { /* ignore */ }
    }
    setMarking(true);
    try {
      await markAttendance.mutateAsync({
        user_id: selectedUser,
        subject_id: markSubject,
        time: new Date().toTimeString().slice(0, 8),
        date: today,
        status: markStatus,
        program_id: markProgram,
        semester_id: markSemester,
      });
      notifySuccess(`Attendance marked as ${markStatus.toUpperCase()}`);
      setMarkOpen(false);
      setSelectedUser(undefined);
      setMarkProgram(undefined);
      setMarkSemester(undefined);
      setMarkSubject(undefined);
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setMarking(false);
    }
  };

  const openMarkModal = () => {
    setMarkProgram(selectedProgram);
    setMarkSemester(selectedSemester);
    setMarkSubject(selectedSubject);
    setSelectedUser(undefined);
    setMarkStatus("present");
    setMarkOpen(true);
  };

  const columns = [
    {
      title: "User",
      dataIndex: "user_name",
      key: "user_name",
      sortable: true,
      render: (name: string | null, record: AttendanceRecord) => {
        const display = name || record.user_id.slice(0, 8);
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-[10px] font-bold text-indigo-700">
              {display.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-text-main">{display}</span>
          </div>
        );
      },
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      sortable: true,
      render: (v: string) => <span className="text-sm text-text-muted">{v}</span>,
    },
    {
      title: "Time",
      dataIndex: "time",
      key: "time",
      sortable: true,
      render: (v: string) => <span className="text-sm text-text-muted">{v?.slice(0, 5) || "-"}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      sortable: true,
      render: (v: string) => <StatusTag status={v} />,
    },
    {
      title: "Confidence",
      dataIndex: "confidence",
      key: "confidence",
      render: (v: number | null) =>
        v ? (
          <span className="text-sm font-medium text-emerald-600">{(v * 100).toFixed(1)}%</span>
        ) : (
          <span className="text-sm text-text-muted">-</span>
        ),
    },
  ];

  if (mode === "scan") {
    return (
      <div className="flex flex-col h-[calc(100dvh-112px)]">
        <div className="flex items-center justify-between px-6 py-3 bg-surface border-b border-border-main flex-shrink-0">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-text-muted">
              Scanned: <strong className="text-text-main">{totalScanned}</strong>
            </span>
            <span className="text-emerald-600">
              Matched: <strong>{matched}</strong>
            </span>
            <span className="text-yellow-600">
              Already: <strong>{alreadyMarked}</strong>
            </span>
            <span className="text-red-500">
              Unrecognized: <strong>{unrecognized}</strong>
            </span>
            <span className="text-text-muted">
              Not Enrolled: <strong>{notEnrolled}</strong>
            </span>
          </div>
          <FormButton variant="delete" icon={<StopCircle size={16} />} onClick={endSessionScan}>
            End Session
          </FormButton>
        </div>

        <div className="flex-1 flex gap-4 p-4 min-h-0">
          <div className="relative flex-1 bg-black rounded-2xl overflow-hidden flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-contain"
              style={{ transform: "scaleX(-1)" }}
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ transform: "scaleX(-1)" }}
            />
            {!scanActive && (
              <div className="absolute inset-0 flex items-center justify-center text-text-muted bg-black/30">
                Scan stopped
              </div>
            )}
          </div>

          <div className="w-72 bg-surface rounded-2xl border border-border-main shadow-sm overflow-y-auto flex-shrink-0 max-h-full p-4">
            <h3 className="text-sm font-semibold text-text-main mb-3">Results</h3>
            {totalScanned === 0 ? (
              <p className="text-sm text-text-muted">Waiting for faces...</p>
            ) : (
              <div className="space-y-2">
                {cumulativeResults.slice().reverse().map((r, i) => (
                  <div
                    key={`${r.user_id}-${i}`}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                      r.status === "matched"
                        ? "bg-emerald-50 text-emerald-700"
                        : r.status === "already_marked"
                        ? "bg-yellow-50 text-yellow-700"
                        : r.status === "not_enrolled"
                        ? "bg-bg-app text-text-muted"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {r.status === "matched" && <UserCheck size={14} />}
                    {r.status === "already_marked" && <span className="text-xs">⏺</span>}
                    {r.status === "unrecognized" && <span className="text-xs">❌</span>}
                    {r.status === "not_enrolled" && <span className="text-xs">🚫</span>}
                    <span className="flex-1 truncate font-medium">
                      {r.user_name || "Unknown"}
                    </span>
                    {r.status === "not_enrolled" && (
                      <span className="text-[10px] text-text-muted ml-auto whitespace-nowrap">not in this class</span>
                    )}
                    {r.confidence && (
                      <span className="text-[11px] opacity-70">
                        {(r.confidence * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Attendance"
        subtitle={`Records for ${today}`}
        extra={
          <div className="flex gap-3">
            <FormButton variant="primary" icon={<Plus size={16} />} onClick={openMarkModal} disabled={isHolidayToday} title={isHolidayToday ? `${today} is ${holidayTitle} — attendance disabled` : undefined}>
              Mark Attendance
            </FormButton>
            <FormButton variant="outline" icon={<ScanLine size={16} />} onClick={startScan} disabled={!selectedSubject || starting || isHolidayToday} loading={starting} title={isHolidayToday ? `${today} is ${holidayTitle} — attendance disabled` : undefined}>
              {starting ? "Starting..." : "Start Scan"}
            </FormButton>
          </div>
        }
      />

      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Select
          placeholder={isTeacher ? "Assigned Programs" : "All Programs"}
          allowClear
          style={{ width: 200 }}
          value={selectedProgram}
          onChange={(val) => { setSelectedProgram(val); setSelectedSemester(undefined); setSelectedSubject(undefined); }}
          options={programOptions.map((p) => ({ label: p.name, value: p.id }))}
        />
        <Select
          placeholder={isTeacher ? "Assigned Semesters" : "All Semesters"}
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
      </div>

      {isHolidayToday && selectedProgram && selectedSemester && selectedSubject ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4 text-sm text-amber-800">Today ({today}) is <strong>{holidayTitle}</strong> for this program — attendance is disabled. Remove the holiday in Academic Calendar to allow marking.</div>
      ) : null}
      {!selectedProgram || !selectedSemester || !selectedSubject ? (
        <EmptyState title="Select Program, Semester & Subject" description="Choose a program, semester, and subject above to view attendance records." />
      ) : isLoading ? (
        <div className="text-center py-16 text-text-muted">Loading attendance records...</div>
      ) : records.length === 0 ? (
        <EmptyState title="No records today" description="No attendance has been marked for today." />
      ) : (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <Table<AttendanceRecord> columns={columns} data={records} rowKey="id" pagination={false} />
        </div>
      )}

      <Modal open={markOpen} onClose={() => { setMarkOpen(false); setSelectedUser(undefined); setMarkStatus("present"); }} title="Mark Attendance" width={520}>
        <div className="space-y-4 py-2">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-text-main mb-1.5">Program</label>
              <Select
                className="w-full"
                placeholder="Program"
                value={markProgram}
                onChange={(val) => { setMarkProgram(val); setMarkSemester(undefined); setMarkSubject(undefined); }}
                options={programOptions.map((p) => ({ label: p.name, value: p.id }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-main mb-1.5">Semester</label>
              <Select
                className="w-full"
                placeholder="Semester"
                value={markSemester}
                onChange={(val) => { setMarkSemester(val); setMarkSubject(undefined); }}
                options={semesterOptions.map((s) => ({ label: s.name, value: s.id }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-main mb-1.5">Subject</label>
              <Select
                className="w-full"
                placeholder="Subject"
                value={markSubject}
                onChange={setMarkSubject}
                options={subjectOptions.map((s) => ({ label: `${s.name} (${s.code})`, value: s.id }))}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Select User</label>
            <Select
              className="w-full"
              placeholder="Choose a user"
              value={selectedUser}
              onChange={setSelectedUser}
              size="large"
              options={users
                .filter((u) => u.role === "student" && u.is_active)
                .map((u) => ({
                  label: `${u.full_name || u.username} (${u.username})`,
                  value: u.id,
                }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Status</label>
            <Select
              className="w-full"
              value={markStatus}
              onChange={(val) => setMarkStatus(val)}
              options={[
                { label: <span className="text-emerald-600">Present</span>, value: "present" },
                { label: <span className="text-amber-600">Late</span>, value: "late" },
                { label: <span className="text-red-500">Absent</span>, value: "absent" },
              ]}
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-text-muted bg-bg-app rounded-xl px-4 py-3">
            <Calendar size={14} className="text-text-muted" />
            <span>{today}</span>
          </div>
          <FormButton
            variant={markStatus === "absent" ? "delete" : "primary"}
            block
            icon={<UserCheck size={16} />}
            onClick={handleMarkAttendance}
            loading={marking}
            disabled={!selectedUser || !markProgram || !markSemester || !markSubject}
          >
            Mark as {markStatus.charAt(0).toUpperCase() + markStatus.slice(1)}
          </FormButton>
        </div>
      </Modal>
    </div>
  );
};

export default AttendancePage;
