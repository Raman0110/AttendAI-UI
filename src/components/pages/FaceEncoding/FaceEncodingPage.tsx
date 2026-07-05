import { useEffect, useState, useRef, useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchFaceEncodingsThunk, createFaceEncodingThunk, deleteFaceEncodingThunk } from "@/redux/slices/faceEncodingSlice";
import { fetchUsersThunk } from "@/redux/slices/userSlice";
import PageHeader from "@/components/atoms/common/PageHeader";
import Table from "@/components/organism/Table";
import EmptyState from "@/components/atoms/common/EmptyState";
import Modal from "@/components/molecules/Modal";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { Button, Select } from "antd";
import { Camera, Trash2, Loader2, CheckCircle2, Circle, User } from "lucide-react";
import { formatDateTime } from "@/utils/formatDate";
import Webcam from "react-webcam";
import { loadFaceModels, getFaceDescriptor } from "@/utils/faceRecognition";
import type { ColumnsType } from "antd/es/table";
import type { FaceEncoding } from "@/types/faceEncoding";
import type { User as UserType } from "@/types/user";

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
  const dispatch = useAppDispatch();
  const { encodings, loading } = useAppSelector((s) => s.faceEncodings);
  const { users } = useAppSelector((s) => s.users);
  const webcamRef = useRef<Webcam>(null);
  const [modelsReady, setModelsReady] = useState(false);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [openCapture, setOpenCapture] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [angles, setAngles] = useState<AngleSlot[]>(ANGLES.map((a) => ({ ...a })));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const selectedUser = users.find((u) => u.id === selectedUserId);

  useEffect(() => {
    if (users.length === 0) dispatch(fetchUsersThunk());
  }, [dispatch, users.length]);

  useEffect(() => {
    if (selectedUserId) dispatch(fetchFaceEncodingsThunk(selectedUserId));
  }, [dispatch, selectedUserId]);

  useEffect(() => {
    loadFaceModels()
      .then(() => setModelsReady(true))
      .catch(() => notifyError("Failed to load face recognition models"))
      .finally(() => setModelsLoading(false));
  }, []);

  const currentAngle = angles[currentIndex];
  const doneCount = angles.filter((a) => a.done).length;

  const handleCapture = async () => {
    const imgSrc = webcamRef.current?.getScreenshot();
    if (!imgSrc || !selectedUserId) return;

    setSaving(true);
    const result = await getFaceDescriptor(imgSrc);

    if ("error" in result) {
      notifyError(result.error);
      setSaving(false);
      return;
    }

    try {
      await dispatch(
        createFaceEncodingThunk({
          user_id: selectedUserId,
          encoding: result.descriptor,
        })
      ).unwrap();
      notifySuccess(`${currentAngle.label} captured`);

      const next = [...angles];
      next[currentIndex].done = true;
      setAngles(next);

      if (currentIndex < angles.length - 1) {
        setCurrentIndex(currentIndex + 1);
      }
    } catch (err) {
      notifyError(err as string || "Failed to save");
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
      await dispatch(deleteFaceEncodingThunk(deleteId)).unwrap();
      notifySuccess("Face encoding deleted");
      setDeleteId(null);
    } catch (err) {
      notifyError(err as string || "Failed to delete");
    }
  };

  const allDone = doneCount === angles.length;

  const columns: ColumnsType<FaceEncoding> = [
    {
      title: "User",
      dataIndex: "user_name",
      key: "user_name",
      render: (v: string | null) => (
        <span className="text-sm font-medium text-gray-700">{v || "Unknown"}</span>
      ),
    },
    {
      title: "Created At",
      dataIndex: "created_at",
      key: "created_at",
      render: (v: string) => formatDateTime(v),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Button
          danger
          size="small"
          icon={<Trash2 size={14} />}
          onClick={() => setDeleteId(record.id)}
        />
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
            <Button
              type="primary"
              icon={<Camera size={16} />}
              onClick={handleOpenCapture}
              disabled={!modelsReady || !selectedUserId}
            >
              {modelsLoading ? "Loading Models..." : "Capture Face"}
            </Button>
          </div>
        }
      />

      {modelsLoading && (
        <div className="flex items-center gap-3 py-8 text-gray-400 justify-center">
          <Loader2 size={20} className="animate-spin" />
          <span>Loading face recognition models...</span>
        </div>
      )}

      {!modelsLoading && !selectedUserId && (
        <EmptyState
          title="Select a user"
          description="Choose a user from the dropdown above to view or register their face encodings."
          icon={<User size={32} />}
        />
      )}

      {!modelsLoading && selectedUserId && loading && (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      )}

      {!modelsLoading && selectedUserId && !loading && encodings.length === 0 && (
        <EmptyState
          title="No face encodings"
          description="This user has no face encodings. Capture their face from multiple angles to register them."
        />
      )}

      {!modelsLoading && selectedUserId && !loading && encodings.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-3 border-b border-gray-50 bg-gray-50/50">
            <p className="text-sm text-gray-500">
              <strong className="text-gray-700">{encodings.length}</strong> encodings for {selectedUser?.full_name || selectedUser?.username}. More angles = better recognition.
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
                  <Circle size={16} className="text-gray-300" />
                )}
                <span className={a.done ? "text-emerald-600 font-medium" : i === currentIndex ? "text-indigo-600 font-medium" : "text-gray-400"}>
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
              <p className="text-lg font-semibold text-gray-800">All angles captured!</p>
              <p className="text-sm text-gray-400">
                {selectedUser?.full_name || selectedUser?.username} is registered from {angles.length} angles.
              </p>
              <Button type="primary" onClick={handleClose}>Done</Button>
            </div>
          ) : !modelsReady ? (
            <div className="flex items-center justify-center gap-3 py-12 text-gray-400">
              <Loader2 size={20} className="animate-spin" />
              <span>Loading models...</span>
            </div>
          ) : (
            <>
              <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-900">
                <Webcam
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{ width: 480, height: 360, facingMode: "user" }}
                  className="w-full"
                />
              </div>

              <div className="text-center">
                <p className="text-sm font-medium text-gray-700">{currentAngle.instruction}</p>
                <p className="text-xs text-gray-400 mt-1">{doneCount} / {angles.length} captured</p>
              </div>

              <Button
                type="primary"
                block
                size="large"
                icon={saving ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
                onClick={handleCapture}
                disabled={saving}
              >
                {saving ? "Saving..." : `Capture ${currentAngle.label}`}
              </Button>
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
