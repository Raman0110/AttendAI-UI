import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

interface PermissionGuardProps {
  roles?: string[];
  children: ReactNode;
}

export const PermissionGuard = ({ roles, children }: PermissionGuardProps) => {
  const user = useAuthStore((s) => s.user);

  if (roles && roles.length > 0) {
    const userRole = user?.role;
    if (!userRole || !roles.includes(userRole)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children}</>;
};
