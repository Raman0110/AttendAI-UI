import type { ReactNode } from 'react';
import { useAuthStore } from '@/stores/authStore';
import ForbiddenPage from '@/components/pages/ForbiddenPage';

interface PermissionGuardProps {
  roles?: string[];
  children: ReactNode;
}

export const PermissionGuard = ({ roles, children }: PermissionGuardProps) => {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);

  if (loading) {
    return <div className="flex items-center justify-center p-8 text-sm text-text-muted">Loading...</div>;
  }

  if (roles && roles.length > 0) {
    const userRole = user?.role;
    if (!userRole || !roles.includes(userRole)) {
      return <ForbiddenPage />;
    }
  }

  return <>{children}</>;
};
