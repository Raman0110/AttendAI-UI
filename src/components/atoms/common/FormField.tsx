import type { ReactNode } from "react";

interface FormFieldProps {
  label: string;
  children: ReactNode;
  error?: string;
  htmlFor?: string;
}

const FormField = ({ label, children, error, htmlFor }: FormFieldProps) => (
  <div>
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-text-main dark:text-text-muted">
      {label}
    </label>
    {children}
    {error && <p className="mt-1.5 text-xs text-red-500 dark:text-error-400">{error}</p>}
  </div>
);

export default FormField;
