import type { ReactNode } from "react";

interface ActionButtonProps {
  icon: ReactNode;
  onClick?: () => void;
  title?: string;
  variant?: "edit" | "delete" | "assign";
}

const variantStyles = {
  edit: "text-text-muted hover:text-indigo-600 hover:bg-indigo-50",
  delete: "text-text-muted hover:text-red-600 hover:bg-red-50",
  assign: "text-text-muted hover:text-cyan-600 hover:bg-cyan-50",
};

const ActionButton = ({ icon, onClick, title, variant = "edit" }: ActionButtonProps) => (
  <button
    onClick={onClick}
    title={title}
    className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${variantStyles[variant]}`}
  >
    {icon}
  </button>
);

export default ActionButton;
