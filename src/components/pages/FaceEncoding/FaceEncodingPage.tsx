import { useState, useRef } from "react";
import { useFaceEncodingsByUser, useRegisterFaceFromImage, useDeleteFaceEncoding } from "@/hooks/queries/useFaceEncodings";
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
import { Camera, Trash2, Loader2, CheckCircle2, Circle, User } from "lucide-react";
import { formatDateTime } from "@/utils/formatDate";
import Webcam from "react-webcam";
import { captureFrameDataUrl } from "@/utils/captureFrame";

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
  const { data: usersRes } = useUsers();
  const users = usersRes?.data ?? [];
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const { data: encodingsRes, isLoading } = useFaceEncodingsByUser(selectedUserId ?? "");
  const encodings = encodingsRes?.data ?? [];
  const registerFace = useRegisterFaceFromImage();
  const deleteFaceEncoding = useDeleteFaceEncoding();

  const webcamRef = useRef<Webcam>(null);
  const [openCapture, setOpenCapture] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [angles, setAngles] = useState<AngleSlot[]>(ANGLES.map((a) => ({ ...a })));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  const selectedUser = users.find((u) => u.id === selectedUserId);
  const currentAngle = angles[currentIndex];
  const doneCount = angles.filter((a) => a.done).length;
  const allDone = doneCount === angles.length;

  const handleCapture = async () => {
    const videoEl = webcamRef.current?.video;
    if (!videoEl || !selectedUserId) return;

    setSaving(true);
    const imageBase64 = captureFrameDataUrl(videoEl).replace(/^data:image\/jpeg;base64,/, "");

    try {
      await registerFace.mutateAsync({ user_id: selectedUserId, image_base64: imageBase64 });
      notifySuccess(`${currentAngle.label} captured`);

      const next = [...angles];
      next[currentIndex].done = true;
      setAngles(next);

      if (currentIndex < angles.length - 1) {
        setCurrentIndex(currentIndex + 1);
      }
    } catch (err) {
      const msg = (err as any)?.response?.data?.message || (err as { message?: string })?.message || "";
      notifyError(msg || "No face detected. Ensure your face is clearly visible and well-lit.");
    }
    setSaving(false);
  };

  const resetWizard = () => {
    setAngles(ANGLES.map((a) => ({ ...a })));
    setCurrentIndex(0);
    setSaving(false);
  };

  const handleOpenCapture = () => {
    if (!selectedUserId) {
      notifyError("Select a user first");
      return;
    }
    setOpenCapture(true);
  };

  const handleClose = () => {
    setOpenCapture(false);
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
              disabled={!selectedUserId}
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
          <div className="px-6 py-3 border-b border-gray-50 bg-bg-app/50">
            <p className="text-sm text-text-muted">
              <strong className="text-text-main">{encodings.length}</strong> encodings for {selectedUser?.full_name || selectedUser?.username}. More angles = better recognition.
            </p>
          </div>
          <Table<FaceEncoding> columns={columns} data={encodings} rowKey="id" />
        </div>
      )}

      <Modal open={openCapture} onClose={handleClose} title="Register Face" width={540}>
        <div className="space-y-5">
          {selectedUser && (
            <div className="flex items-center gap-2 px-3 py-2 bg-indigo-50 rounded-lg text-sm text-indigo-700">
              <User size={14} />
              <span>Encoding for: <strong>{selectedUser.full_name || selectedUser.username}</strong></span>
            </div>
          )}

          {/* Angle progress */}
          <div className="flex items-center justify-center gap-3">
            {angles.map((a, i) => (
              <div key={a.key} className="flex items-center gap-1 text-xs">
                {a.done ? (
                  <CheckCircle2 size={16} className="text-emerald-500" />
                ) : i === currentIndex ? (
                  <Camera size={16} className="text-indigo-500" />
                ) : (
                  <Circle size={16} className="text-text-muted" />
                )}
                <span className={a.done ? "text-emerald-600 font-medium" : i === currentIndex ? "text-indigo-600 font-medium" : "text-text-muted"}>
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
              <div className="rounded-xl overflow-hidden border border-border-main bg-gray-900">
                <Webcam
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{ width: 480, height: 360, facingMode: "user" }}
                  className="w-full"
                />
              </div>

              <div className="text-center">
                <p className="text-sm font-medium text-text-main">{currentAngle.instruction}</p>
                <p className="text-xs text-text-muted mt-1">{doneCount} / {angles.length} captured</p>
              </div>

              <FormButton
                variant="primary"
                block
                icon={saving ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
                onClick={handleCapture}
                disabled={saving}
              >
                {saving ? "Saving..." : `Capture ${currentAngle.label}`}
              </FormButton>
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
