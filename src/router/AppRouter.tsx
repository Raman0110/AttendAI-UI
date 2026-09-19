import { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { flattenRoutes } from '@/shared/utils/routeUtils';
import { protectedRoutes, publicRoutes } from '@/config/routes.config';
import { AuthGuard, PermissionGuard } from '@/router/guards';
import Loader from '@/components/atoms/common/Loader';
import { useAuthStore } from '@/stores/authStore';

const flatPublic = flattenRoutes(publicRoutes);
const flatProtected = flattenRoutes(protectedRoutes);

const AppRouter = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const sessionExpired = useAuthStore((s) => s.sessionExpired);
  const isAuthed = isAuthenticated && !sessionExpired;
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        {flatPublic.map(
          ({ path, element: Component }) =>
            Component && (
              <Route
                key={path}
                path={path}
                element={
                  <AuthGuard requireAuth={false}>
                    <Component />
                  </AuthGuard>
                }
              />
            ),
        )}

        <Route element={<AuthGuard requireAuth><AppLayout /></AuthGuard>}>
          {flatProtected.map(
            ({ path, element: Component, meta }) =>
              Component && (
                <Route
                  key={path}
                  path={path}
                  element={
                    <PermissionGuard roles={meta?.roles}>
                      <Component />
                    </PermissionGuard>
                  }
                />
              ),
          )}
        </Route>

        <Route path="/" element={<Navigate to={isAuthed ? "/dashboard" : "/login"} replace />} />
        <Route path="*" element={<Navigate to={isAuthed ? "/dashboard" : "/login"} replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRouter;
