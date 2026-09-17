import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
}

const EmptyState = ({ title = "No data", description = "There is nothing here yet.", icon }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center py-20">
    <div className="w-16 h-16 rounded-2xl bg-bg-app border border-border-main flex items-center justify-center mb-4">
      {icon || <Inbox size={32} strokeWidth={1.5} className="text-text-muted" />}
    </div>
    <h3 className="text-base font-semibold text-text-muted">{title}</h3>
    <p className="mt-1 text-sm text-text-muted">{description}</p>
  </div>
);

export default EmptyState;
