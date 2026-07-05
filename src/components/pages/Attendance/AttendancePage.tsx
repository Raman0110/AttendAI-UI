import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  fetchAttendanceByDateThunk,
  markAttendanceThunk,
  scanBatchThunk,
} from "@/redux/slices/attendanceSlice";
import { fetchUsersThunk } from "@/redux/slices/userSlice";
import { fetchProgramsThunk } from "@/redux/slices/programSlice";
import { fetchSemestersThunk } from "@/redux/slices/semesterSlice";
import { fetchTeacherAssignmentsThunk, clearAssignments } from "@/redux/slices/teacherAssignmentSlice";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import StatusTag from "@/components/atoms/common/StatusTag";
import EmptyState from "@/components/atoms/common/EmptyState";
import Modal from "@/components/molecules/Modal";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { Button, Select } from "antd";
import {
  Plus, ScanLine, Calendar, UserCheck, Loader2, StopCircle, Camera,
} from "lucide-react";
import { loadFaceModels, getAllFaceDescriptors } from "@/utils/faceRecognition";
import type { ColumnsType } from "antd/es/table";
import type { AttendanceRecord, ScanMatchResult } from "@/types/attendance";
import dayjs from "dayjs";

const SCAN_INTERVAL_MS = 2500;

interface FaceBoxData {
  x: number;
  y: number;
  width: number;
  height: number;
  status: "matched" | "already_marked" | "unrecognized";
  name?: string;
}

const AttendancePage = () => {
  const dispatch = useAppDispatch();
  const { records, loading } = useAppSelector((s) => s.attendance);
  const { users } = useAppSelector((s) => s.users);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resultsRef = useRef<ScanMatchResult[]>([]);
  const today = dayjs().format("YYYY-MM-DD");

  const [markOpen, setMarkOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string | undefined>(undefined);
  const [marking, setMarking] = useState(false);

  const [mode, setMode] = useState<"table" | "scan">("table");
  const [scanActive, setScanActive] = useState(false);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [cumulativeResults, setCumulativeResults] = useState<ScanMatchResult[]>([]);
  const [currentBoxes, setCurrentBoxes] = useState<FaceBoxData[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<string | undefined>(undefined);
  const [selectedSemester, setSelectedSemester] = useState<string | undefined>(undefined);

  const { programs } = useAppSelector((s) => s.programs);
  const { semesters } = useAppSelector((s) => s.semesters);
  const authUser = useAppSelector((s) => s.auth.user);
  const { assignments } = useAppSelector((s) => s.teacherAssignments);
  const isTeacher = authUser?.role === "teacher";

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

  const programOptions = isTeacher && teacherAssignedProgramIds
    ? programs.filter((p) => teacherAssignedProgramIds.has(p.id))
    : programs;

  const semesterOptions = isTeacher && teacherAssignedSemesterIds
    ? semesters.filter((s) => teacherAssignedSemesterIds.has(s.id))
    : semesters;

  const matched = cumulativeResults.filter((r) => r.status === "matched").length;
  const alreadyMarked = cumulativeResults.filter((r) => r.status === "already_marked").length;
  const unrecognized = cumulativeResults.filter((r) => r.status === "unrecognized").length;
  const totalScanned = matched + alreadyMarked + unrecognized;

  useEffect(() => {
    dispatch(fetchUsersThunk());
    dispatch(fetchProgramsThunk());
    dispatch(fetchSemestersThunk());
    if (authUser?.role === "teacher") {
      dispatch(fetchTeacherAssignmentsThunk(authUser.id));
    }
  }, [dispatch, authUser]);

  useEffect(() => {
    dispatch(fetchAttendanceByDateThunk({ date: today, program_id: selectedProgram, semester_id: selectedSemester }));
  }, [dispatch, today, selectedProgram, selectedSemester]);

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

      let color = "#ef4444"; // red: unrecognized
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
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    let faces: { descriptor: number[]; box: { x: number; y: number; width: number; height: number } }[];
    try {
      faces = await getAllFaceDescriptors(video);
    } catch (err) {
      console.error("[doScan] Face detection error:", err);
      setCurrentBoxes([]);
      drawBoxes([], video, canvas);
      return;
    }

    if (faces.length === 0) {
      setCurrentBoxes([]);
      drawBoxes([], video, canvas);
      return;
    }

    const boxes: FaceBoxData[] = faces.map((f) => ({
      x: f.box.x,
      y: f.box.y,
      width: f.box.width,
      height: f.box.height,
      status: "unrecognized" as const,
    }));

    try {
      const result = await dispatch(
        scanBatchThunk(faces.map((f) => f.descriptor))
      ).unwrap();

      for (let i = 0; i < result.results.length && i < boxes.length; i++) {
        const r = result.results[i];
        if (r.status === "matched" || r.status === "already_marked") {
          boxes[i].status = r.status;
          boxes[i].name = r.user_name || undefined;
        }
      }

      const newResults = result.results.filter((r) => r.status !== "pending");
      resultsRef.current = [...resultsRef.current, ...newResults];
      setCumulativeResults([...resultsRef.current]);
    } catch {
      // all stay unrecognized
    }

    setCurrentBoxes(boxes);
    drawBoxes(boxes, video, canvas);
  }, [dispatch, drawBoxes]);

  const startScan = async () => {
    setModelsLoading(true);
    try {
      await loadFaceModels();
    } catch (err) {
      notifyError(`Face model error: ${(err as Error)?.message || "Unknown"}`);
      console.error("[startScan] Model load error:", err);
      setModelsLoading(false);
      setMode("table");
      return;
    }
    setModelsLoading(false);

    // Set scan mode FIRST so the <video> element exists in DOM
    setMode("scan");
    setScanActive(true);
    setCumulativeResults([]);
    setCurrentBoxes([]);
    resultsRef.current = [];

    // Wait a tick for the video element to render
    await new Promise((r) => setTimeout(r, 50));

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setVideoReady(true);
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
    setVideoReady(false);
    setCurrentBoxes([]);
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => { stopScanInternal(); dispatch(clearAssignments()); };
  }, [dispatch, stopScanInternal]);

  const stopScan = () => {
    stopScanInternal();
    setMode("table");
    dispatch(fetchAttendanceByDateThunk({ date: today, program_id: selectedProgram, semester_id: selectedSemester }));
  };

  const handleMarkAttendance = async () => {
    if (!selectedUser) return;
    setMarking(true);
    try {
      await dispatch(
        markAttendanceThunk({
          user_id: selectedUser,
          time: new Date().toTimeString().slice(0, 8),
          date: today,
          status: "present",
        })
      ).unwrap();
      notifySuccess("Attendance marked successfully");
      setMarkOpen(false);
      setSelectedUser(undefined);
    } catch (err) {
      notifyError(err as string);
    } finally {
      setMarking(false);
    }
  };

  const columns: ColumnsType<AttendanceRecord> = [
    {
      title: "User",
      dataIndex: "user_name",
      key: "user_name",
      render: (name: string | null, record) => {
        const display = name || record.user_id.slice(0, 8);
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-[10px] font-bold text-indigo-700">
              {display.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-gray-700">{display}</span>
          </div>
        );
      },
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: (v: string) => <span className="text-sm text-gray-600">{v}</span>,
    },
    {
      title: "Time",
      dataIndex: "time",
      key: "time",
      render: (v: string) => <span className="text-sm text-gray-500">{v?.slice(0, 5) || "-"}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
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
          <span className="text-sm text-gray-300">-</span>
        ),
    },
  ];

  if (mode === "scan") {
    return (
      <div className="flex flex-col h-full">
        {/* Scan toolbar */}
        <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-500">
              Scanned: <strong className="text-gray-800">{totalScanned}</strong>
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
          </div>
          <Button
            danger
            icon={<StopCircle size={16} />}
            onClick={stopScan}
          >
            Stop Scan
          </Button>
        </div>

        {/* Scan content: video + results */}
        <div className="flex-1 flex gap-4 p-4 min-h-0">
          <div className="relative flex-1 bg-black rounded-2xl overflow-hidden flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-contain ${videoReady ? "" : "hidden"}`}
              style={{ transform: "scaleX(-1)" }}
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ transform: "scaleX(-1)" }}
            />
            {modelsLoading && (
              <div className="absolute inset-0 flex items-center justify-center text-white gap-3 bg-black/50">
                <Loader2 size={24} className="animate-spin" />
                <span>Loading face models...</span>
              </div>
            )}
            {!modelsLoading && !videoReady && (
              <div className="absolute inset-0 flex items-center justify-center text-white bg-black/50">
                <Loader2 size={24} className="animate-spin" />
              </div>
            )}
            {!scanActive && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-300 bg-black/30">
                Scan stopped
              </div>
            )}
          </div>

          {/* Results sidebar */}
          <div className="w-72 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-y-auto flex-shrink-0 p-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Results</h3>
            {totalScanned === 0 ? (
              <p className="text-sm text-gray-400">Waiting for faces...</p>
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
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {r.status === "matched" && <UserCheck size={14} />}
                    {r.status === "already_marked" && <span className="text-xs">⏺</span>}
                    {r.status === "unrecognized" && <span className="text-xs">❌</span>}
                    <span className="flex-1 truncate font-medium">
                      {r.user_name || "Unknown"}
                    </span>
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
            <Button type="primary" icon={<Plus size={16} />} onClick={() => setMarkOpen(true)} className="shadow-lg shadow-indigo-500/25">
              Mark Attendance
            </Button>
            <Button icon={<ScanLine size={16} />} onClick={startScan}>
              Start Scan
            </Button>
          </div>
        }
      />

      <div className="flex items-center gap-3 mb-4">
        <Select
          placeholder={isTeacher ? "Assigned Programs" : "All Programs"}
          allowClear
          style={{ width: 240 }}
          value={selectedProgram}
          onChange={(val) => { setSelectedProgram(val); setSelectedSemester(undefined); }}
          options={programOptions.map((p) => ({ label: p.name, value: p.id }))}
        />
        <Select
          placeholder={isTeacher ? "Assigned Semesters" : "All Semesters"}
          allowClear
          style={{ width: 240 }}
          value={selectedSemester}
          onChange={setSelectedSemester}
          options={semesterOptions.map((s) => ({ label: s.name, value: s.id }))}
        />
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-300">Loading attendance records...</div>
      ) : records.length === 0 ? (
        <EmptyState title="No records today" description="No attendance has been marked for today." />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <Table<AttendanceRecord> columns={columns} data={records} rowKey="id" pagination={false} />
        </div>
      )}

      <Modal open={markOpen} onClose={() => { setMarkOpen(false); setSelectedUser(undefined); }} title="Mark Attendance" width={460}>
        <div className="space-y-5 py-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Select User</label>
            <Select
              className="w-full"
              placeholder="Choose a user"
              value={selectedUser}
              onChange={setSelectedUser}
              size="large"
              options={users
                .filter((u) => u.is_active)
                .map((u) => ({
                  label: `${u.full_name || u.username} (${u.username})`,
                  value: u.id,
                }))}
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400 bg-gray-50 rounded-xl px-4 py-3">
            <Calendar size={14} className="text-gray-300" />
            <span>{today}</span>
          </div>
          <Button
            type="primary"
            block
            size="large"
            icon={<UserCheck size={16} />}
            onClick={handleMarkAttendance}
            loading={marking}
            disabled={!selectedUser}
          >
            Mark as Present
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default AttendancePage;
