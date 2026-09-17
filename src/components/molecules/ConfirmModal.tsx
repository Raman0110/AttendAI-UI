import { AlertTriangle } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  loading?: boolean;
}

const ConfirmModal = ({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  loading = false,
}: ConfirmModalProps) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-fade-in">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4 border border-red-100">
            <AlertTriangle className="text-red-500" size={22} />
          </div>
          <h3 className="text-lg font-semibold text-text-main">{title}</h3>
          <p className="mt-2 text-sm text-text-muted">{description}</p>
          <div className="flex gap-3 mt-6 w-full">
            <button onClick={onClose} className="form-btn form-btn-outline flex-1 justify-center py-2.5">
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="form-btn form-btn-delete flex-1 justify-center py-2.5"
            >
              {loading ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
