import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useFaceEncodingsByUser, useRegisterFaceFromImage, useDeleteFaceEncoding, useFaceGuidance } from "@/hooks/queries/useFaceEncodings";
import { useUsers } from "@/hooks/queries/useUsers";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import EmptyState from "@/components/atoms/common/EmptyState";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import ActionButton from "@/components/atoms/common/ActionButton";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { Select } from "antd";
import FormButton from "@/components/atoms/common/FormButton";
import { Camera, Trash2, CheckCircle2, Circle, User } from "lucide-react";
import { formatDateTime } from "@/utils/formatDate";
import Webcam from "react-webcam";
import { captureFrameDataUrl, captureFrameLowRes } from "@/utils/captureFrame";

import type { FaceEncoding } from "@/types/faceEncoding";

interface AngleSlot {
  key: string;
  label: string;
  instruction: string;
  done: boolean;
}

const ANGLES: AngleSlot[] = [
  { key: "front", label: "Front", instruction: "Look straight at the camera", done: false },
  { key: "left", label: "Left", instruction: "Turn your head slightly to the left", done: false },
  { key: "right", label: "Right", instruction: "Turn your head slightly to the right", done: false },
  { key: "up", label: "Up", instruction: "Tilt your head slightly up", done: false },
  { key: "down", label: "Down", instruction: "Tilt your head slightly down", done: false },
];

const FaceEncodingPage = () => {
  const { data: usersRes } = useUsers({ limit: 100 });
  // Memoize: `?.data ?? []` creates a new array every render, which would
  // re-trigger effects below in an infinite loop (max update depth crash).
  const users = useMemo(() => usersRes?.data ?? [], [usersRes]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const { data: encodingsRes, isLoading } = useFaceEncodingsByUser(selectedUserId ?? "");
  const encodings = useMemo(() => encodingsRes?.data ?? [], [encodingsRes]);
  const registerFace = useRegisterFaceFromImage();
  const deleteFaceEncoding = useDeleteFaceEncoding();
  const guidanceMutation = useFaceGuidance();

  const webcamRef = useRef<Webcam>(null);
  const [openCapture, setOpenCapture] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [angles, setAngles] = useState<AngleSlot[]>(ANGLES.map((a) => ({ ...a })));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [guidance, setGuidance] = useState<string>("Position face in oval");
  const [isFitted, setIsFitted] = useState(false);
  const [autoTries, setAutoTries] = useState(0);
  const stableSinceRef = useRef<number>(0);
  const pollRef = useRef<number | null>(null);
  const cooldownRef = useRef(false);
  const longPressRef = useRef<number | null>(null);

  const selectedUser = users.find((u) => u.id === selectedUserId);
  const currentAngle = angles[currentIndex];
  const doneCount = angles.filter((a) => a.done).length;
  const allDone = doneCount === angles.length;
  const remaining = 5 - encodings.length;
  const isMaxReached = encodings.length >= 5;

  // Pre-mark angles based on already enrolled pose_label from server.
  // Guarded with equality checks: setState with a new array every run
  // would re-render forever (Maximum update depth exceeded -> dead UI).
  useEffect(() => {
    const enrolledPoses = new Set(encodings.map((e: any) => (e.pose_label || "").toLowerCase()));
    setAngles((prev) => {
      const next = ANGLES.map((a) => ({ ...a, done: enrolledPoses.has(a.key) }));
      const same = prev.length === next.length && prev.every((p, i) => p.done === next[i].done);
      return same ? prev : next;
    });
    const order = ANGLES.map((a) => a.key);
    const firstUndone = order.findIndex((k) => !enrolledPoses.has(k));
    const nextIndex = firstUndone === -1 ? 0 : firstUndone;
    setCurrentIndex((prev) => (prev === nextIndex ? prev : nextIndex));
  }, [encodings]);

  // Reset auto tries when angle changes
  useEffect(() => {
    setAutoTries(0);
    stableSinceRef.current = 0;
  }, [currentIndex]);

  const doCapture = useCallback(async (force = false) => {
    const videoEl = webcamRef.current?.video as HTMLVideoElement | undefined;
    if (!videoEl || !selectedUserId || saving || cooldownRef.current) return;
    if (isMaxReached && !force) {
      notifyError("Maximum 5 encodings per user reached. Delete one to add a new pose.");
      return;
    }
    // Check duplicate pose before capturing (unless force)
    if (!force && encodings.some((e: any) => (e.pose_label || "").toLowerCase() === currentAngle.key)) {
      notifyError(`Pose '${currentAngle.label}' already enrolled`);
      return;
    }
    setSaving(true);
    cooldownRef.current = true;
    const imageBase64 = captureFrameDataUrl(videoEl).replace(/^data:image\/jpeg;base64,/, "");
    try {
      await registerFace.mutateAsync({ user_id: selectedUserId, image_base64: imageBase64, pose_label: currentAngle.key });
      notifySuccess(`${currentAngle.label} captured`);
      const next = [...angles];
      next[currentIndex].done = true;
      setAngles(next);
      if (currentIndex < angles.length - 1) {
        const nxt = next.findIndex((a) => !a.done);
        if (nxt !== -1) setCurrentIndex(nxt);
      }
    } catch (err) {
      const msg = (err as any)?.response?.data?.message || (err as { message?: string })?.message || "";
      if (msg.toLowerCase().includes("maximum 5")) {
        notifyError("Maximum 5 encodings per user reached");
      } else if (msg.toLowerCase().includes("already enrolled") || msg.toLowerCase().includes("duplicate")) {
        notifyError(msg);
        // Mark as done to skip duplicate
        const next = [...angles];
        next[currentIndex].done = true;
        setAngles(next);
        const nxt = next.findIndex((a) => !a.done);
        if (nxt !== -1) setCurrentIndex(nxt);
      } else {
        notifyError(msg || "No face detected. Ensure your face is centered in the oval and well-lit.");
      }
    }
    setSaving(false);
    setTimeout(() => { cooldownRef.current = false; }, 1200);
  }, [selectedUserId, saving, currentAngle, angles, currentIndex, encodings, registerFace]);

  // Auto-capture poll every 400ms when modal open - more lenient and robust
  const doCaptureRef = useRef(doCapture);
  useEffect(() => { doCaptureRef.current = doCapture; }, [doCapture]);
  const guidanceRef = useRef(guidanceMutation);
  useEffect(() => { guidanceRef.current = guidanceMutation; }, [guidanceMutation]);

  useEffect(() => {
    if (!openCapture || allDone || saving || isMaxReached) return;
    let cancelled = false;
    let timeoutId: number | null = null;
    const poll = async () => {
      if (cancelled) return;
      const videoEl = webcamRef.current?.video as HTMLVideoElement | undefined;
      if (!videoEl || videoEl.readyState < 2 || videoEl.videoWidth === 0) {
        setGuidance("Position face in oval");
        setIsFitted(false);
        timeoutId = window.setTimeout(poll, 400) as unknown as number;
        return;
      }
      try {
        const lowRes = captureFrameLowRes(videoEl, 320);
        if (!lowRes) {
          timeoutId = window.setTimeout(poll, 400) as unknown as number;
          return;
        }
        const res: any = await guidanceRef.current.mutateAsync({ image_base64: lowRes, expected_pose: currentAngle.key } as any);
        if (cancelled) return;
        const data = res?.data ?? res;
        const g = (data as any)?.data ?? data;
        const pose = (g.pose_label || "none").toLowerCase();
        const guidanceText: string = g.guidance || "Hold steady";
        const pass: boolean = !!g.quality_pass;
        setGuidance(guidanceText);
        const isMatch = pose === currentAngle.key && pass;
        setIsFitted(isMatch);
        if (isMatch) {
          if (!stableSinceRef.current) stableSinceRef.current = Date.now();
          if (Date.now() - stableSinceRef.current > 500 && !cooldownRef.current) {
            await doCaptureRef.current(false);
            stableSinceRef.current = 0;
            setAutoTries(0);
          }
        } else {
          stableSinceRef.current = 0;
          // Count tries to show manual fallback hint
          setAutoTries((t) => t + 1);
        }
      } catch {
        setGuidance(currentAngle.instruction);
      }
      if (!cancelled) timeoutId = window.setTimeout(poll, 400) as unknown as number;
    };
    poll();
    return () => {
      cancelled = true;
      if (timeoutId) window.clearTimeout(timeoutId);
      stableSinceRef.current = 0;
    };
  }, [openCapture, currentAngle.key, allDone, saving, isMaxReached]);

  const handlePointerDown = () => {
    if (longPressRef.current) window.clearTimeout(longPressRef.current);
    longPressRef.current = window.setTimeout(() => {
      doCapture(true);
    }, 2000) as unknown as number;
  };
  const clearLongPress = () => {
    if (longPressRef.current) {
      window.clearTimeout(longPressRef.current);
      longPressRef.current = null;
    }
  };

  const resetWizard = () => {
    setAngles(ANGLES.map((a) => ({ ...a })));
    setCurrentIndex(0);
    setSaving(false);
    setGuidance("Position face in oval");
    setIsFitted(false);
    stableSinceRef.current = 0;
    cooldownRef.current = false;
  };

  const handleOpenCapture = () => {
    if (!selectedUserId) {
      notifyError("Select a user first");
      return;
    }
    if (isMaxReached) {
      notifyError("Maximum 5 encodings per user reached. Delete one to add a new pose.");
      return;
    }
    // Re-sync angles with server before opening
    const enrolledPoses = new Set(encodings.map((e: any) => (e.pose_label || "").toLowerCase()));
    const next = ANGLES.map((a) => ({ ...a, done: enrolledPoses.has(a.key) }));
    setAngles(next);
    const firstUndone = next.findIndex((a) => !a.done);
    setCurrentIndex(firstUndone === -1 ? 0 : firstUndone);
    setGuidance("Position face in oval");
    setIsFitted(false);
    setOpenCapture(true);
  };

  const handleClose = () => {
    setOpenCapture(false);
    if (pollRef.current) window.clearInterval(pollRef.current);
    resetWizard();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteFaceEncoding.mutateAsync(deleteId);
      notifySuccess("Face encoding deleted");
      setDeleteId(null);
    } catch {
      notifyError("Failed to delete");
    }
  };

  const columns = [
    {
      title: "User",
      dataIndex: "user_name",
      key: "user_name",
      sortable: true,
      render: (v: string | null) => (
        <span className="text-sm font-medium text-text-main">{v || "Unknown"}</span>
      ),
    },
    {
      title: "Pose",
      dataIndex: "pose_label",
      key: "pose_label",
      sortable: true,
      render: (v: string | null) => v ? <span className="text-xs px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 capitalize">{v}</span> : <span className="text-text-muted">-</span>,
    },
    {
      title: "Created At",
      dataIndex: "created_at",
      key: "created_at",
      sortable: true,
      render: (v: string) => formatDateTime(v),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: unknown, record: FaceEncoding) => (
        <ActionButton icon={<Trash2 size={14} />} onClick={() => setDeleteId(record.id)} title="Delete" variant="delete" />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Face Encoding"
        subtitle="Register a user's face from multiple angles for better recognition"
        extra={
          <div className="flex items-center gap-3">
            <Select
              className="min-w-[200px]"
              placeholder="Select a user"
              value={selectedUserId}
              onChange={setSelectedUserId}
              size="large"
              options={users
                .filter((u) => u.is_active)
                .map((u) => ({
                  label: `${u.full_name || u.username} (${u.username})`,
                  value: u.id,
                }))}
            />
            <FormButton
              variant="primary"
              icon={<Camera size={16} />}
              onClick={handleOpenCapture}
              disabled={!selectedUserId || isMaxReached}
              title={isMaxReached ? "Maximum 5 reached" : "Capture Face"}
            >
              Capture Face
            </FormButton>
          </div>
        }
      />

      {!selectedUserId && (
        <EmptyState
          title="Select a user"
          description="Choose a user from the dropdown above to view or register their face encodings."
          icon={<User size={32} />}
        />
      )}

      {selectedUserId && isLoading && (
        <div className="text-center py-12 text-text-muted">Loading...</div>
      )}

      {selectedUserId && !isLoading && encodings.length === 0 && (
        <EmptyState
          title="No face encodings"
          description="This user has no face encodings. Capture their face from multiple angles to register them."
        />
      )}

      {selectedUserId && !isLoading && encodings.length > 0 && (
        <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
          <div className="px-6 py-3 border-b border-gray-50 bg-bg-app/50 flex items-center justify-between">
            <p className="text-sm text-text-muted">
              <strong className="text-text-main">{encodings.length}/5</strong> encodings for {selectedUser?.full_name || selectedUser?.username}. {isMaxReached ? "Maximum reached — delete to add new." : `Remaining: ${remaining} — more angles = better recognition.`}
            </p>
            {isMaxReached && <span className="text-xs px-2 py-1 rounded bg-amber-100 text-amber-700 font-medium">Max 5</span>}
          </div>
          <Table<FaceEncoding> columns={columns} data={encodings} rowKey="id" />
        </div>
      )}

      <Modal open={openCapture} onClose={handleClose} title="Register Face" width={560}>
        <div className="space-y-5">
          {selectedUser && (
            <div className="flex items-center gap-2 px-3 py-2 bg-indigo-50 rounded-lg text-sm text-indigo-700">
              <User size={14} />
              <span>Encoding for: <strong>{selectedUser.full_name || selectedUser.username}</strong> — {encodings.length}/5 enrolled</span>
            </div>
          )}

          {/* Angle progress */}
          <div className="flex items-center justify-center gap-2">
            {angles.map((a, i) => (
              <div key={a.key} className="flex items-center gap-1 text-xs">
                {a.done ? (
                  <CheckCircle2 size={16} className="text-emerald-500" />
                ) : i === currentIndex ? (
                  <Camera size={16} className={isFitted ? "text-emerald-500" : "text-indigo-500"} />
                ) : (
                  <Circle size={16} className="text-text-muted" />
                )}
                <span className={a.done ? "text-emerald-600 font-medium" : i === currentIndex ? (isFitted ? "text-emerald-600 font-medium" : "text-indigo-600 font-medium") : "text-text-muted"}>
                  {a.label}
                </span>
                {i < angles.length - 1 && <span className="text-gray-200 mx-0.5">—</span>}
              </div>
            ))}
          </div>

          {allDone ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                <CheckCircle2 size={28} className="text-emerald-600" />
              </div>
              <p className="text-lg font-semibold text-text-main">All angles captured!</p>
              <p className="text-sm text-text-muted">
                {selectedUser?.full_name || selectedUser?.username} is registered from {angles.length} angles.
              </p>
              <FormButton variant="primary" onClick={handleClose}>Done</FormButton>
            </div>
          ) : (
            <>
              <div className="relative rounded-xl overflow-hidden border-2 bg-gray-900 aspect-[4/3]" style={{ borderColor: isFitted ? "#10b981" : "#6366f1" }}>
                <Webcam
                  ref={webcamRef}
                  mirrored
                  screenshotFormat="image/jpeg"
                  videoConstraints={{ width: 480, height: 360, facingMode: "user" }}
                  className="w-full h-full object-cover"
                  style={{ transform: "scaleX(-1)" } as any}
                />
                {/* Circular guide where user fits face */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-[65%] h-[78%] rounded-[50%] border-[3px] border-white/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]" style={{ borderColor: isFitted ? "#10b981" : "rgba(255,255,255,0.9)" }} />
                </div>
                {/* Hidden long-press area */}
                <div
                  onPointerDown={handlePointerDown}
                  onPointerUp={clearLongPress}
                  onPointerLeave={clearLongPress}
                  onPointerCancel={clearLongPress}
                  onContextMenu={(e) => e.preventDefault()}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="w-[65%] h-[78%] rounded-[50%] touch-none select-none cursor-pointer" aria-label="Hold 2s to force capture" />
                </div>
                {/* Guidance text */}
                <p className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-black/60 text-white text-xs font-medium backdrop-blur whitespace-nowrap">
                  {guidance}
                </p>
                {saving && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="text-white text-sm font-medium">Saving...</span>
                  </div>
                )}
              </div>

              <div className="text-center space-y-2">
                <p className="text-xs text-text-muted">Hold steady in oval — auto captures when pose matches. Or hold oval 2s to force.</p>
                <p className="text-xs text-text-muted">{doneCount} / {angles.length} captured • {encodings.length}/5 total</p>
                {autoTries > 12 && !isFitted && (
                  <FormButton variant="outline" onClick={() => doCapture(false)} disabled={saving} className="!py-1 !text-xs">
                    Capture {currentAngle.label} manually
                  </FormButton>
                )}
              </div>
            </>
          )}
        </div>
      </Modal>

      <ConfirmModal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Face Encoding?"
        description="This will remove the face encoding record. Removing angles may reduce recognition accuracy."
      />
    </div>
  );
};

export default FaceEncodingPage;
