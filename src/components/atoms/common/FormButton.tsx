import type { ReactNode } from "react";

interface FormButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: "submit" | "button";
  variant?: "primary" | "outline" | "delete";
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  icon?: ReactNode;
  block?: boolean;
}

const FormButton = ({
  children,
  onClick,
  type = "button",
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  icon,
  block = false,
}: FormButtonProps) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`form-btn form-btn-${variant} ${block ? "w-full" : ""} ${disabled || loading ? "form-btn-disabled" : ""} ${className}`}
    >
      {loading && <span className="form-btn-spinner" />}
      {!loading && icon && <span className="form-btn-icon">{icon}</span>}
      {children}
    </button>
  );
};

export default FormButton;