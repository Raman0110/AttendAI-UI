import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

interface AuthGuardProps {
  children: ReactNode;
  requireAuth: boolean;
}

export const AuthGuard = ({ children, requireAuth }: AuthGuardProps) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const sessionExpired = useAuthStore((s) => s.sessionExpired);
  const loading = useAuthStore((s) => s.loading);

  // Only show full-page loader for protected routes; login page should stay visible and show field errors
  if (loading && requireAuth) {
    return <div className="flex items-center justify-center min-h-screen text-sm text-text-muted">Loading...</div>;
  }

  // When session expired, keep current page visible with banner (deferred redirect on click)
  // Only redirect immediately if not authenticated and not in deferred state
  if (requireAuth && !isAuthenticated && !sessionExpired) {
    return <Navigate to="/login" replace />;
  }

  if (!requireAuth && isAuthenticated && !sessionExpired) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};
