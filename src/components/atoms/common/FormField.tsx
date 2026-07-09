import type { ReactNode } from "react";

interface FormFieldProps {
  label: string;
  children: ReactNode;
  error?: string;
  htmlFor?: string;
}

const FormField = ({ label, children, error, htmlFor }: FormFieldProps) => (
  <div>
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
      {label}
    </label>
    {children}
    {error && <p className="mt-1.5 text-xs text-red-500 dark:text-error-400">{error}</p>}
  </div>
);

export default FormField;
