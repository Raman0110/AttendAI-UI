import { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { queryClient } from '@/lib/queryClient';
import { ErrorBoundary } from '@/shared/ErrorBoundary';

export const AppLayout = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const sessionExpired = useAuthStore((s) => s.sessionExpired);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Session expired: wait for user click anywhere, then redirect to login (choice 2)
  useEffect(() => {
    if (!sessionExpired) return;
    const onClick = () => {
      logout();
      try { queryClient.clear(); } catch {}
      window.location.replace("/login");
    };
    // Delay to allow banner to show first, then listen for next click
    const t = setTimeout(() => document.addEventListener("click", onClick, { once: true }), 300);
    return () => {
      clearTimeout(t);
      document.removeEventListener("click", onClick);
    };
  }, [sessionExpired, logout, navigate]);

  const handleToggle = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileOpen((v) => !v);
    } else {
      setIsCollapsed((v) => !v);
    }
  };

  return (
    <div className="h-screen w-full overflow-hidden flex bg-bg-app text-text-main font-sans">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex h-full flex-shrink-0">
        <Sidebar isCollapsed={isCollapsed} />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 h-full max-w-[85vw] flex-shrink-0">
            <Sidebar isCollapsed={false} />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        <Header isCollapsed={isCollapsed} setIsCollapsed={handleToggle} />
        {sessionExpired && (
          <div className="bg-amber-100 border-b border-amber-300 text-amber-900 text-sm text-center px-4 py-2 flex items-center justify-center gap-3">
            <span>Session expired — please login again. Click anywhere or</span>
            <button
              onClick={() => {
                logout();
                try { queryClient.clear(); } catch {}
                window.location.replace("/login");
              }}
              className="px-3 py-1 bg-amber-600 text-white rounded text-xs font-medium hover:bg-amber-700"
            >
              Login
            </button>
          </div>
        )}
        <main className="flex-1 overflow-y-auto p-3 md:p-6">
          <div className="w-full">
            <ErrorBoundary key={location.pathname}>
              <Outlet />
            </ErrorBoundary>
          </div>
        </main>
      </div>

      <Toaster position="top-right" richColors toastOptions={{ style: { borderRadius: '12px', padding: '12px 16px', fontSize: '14px' } }} />
    </div>
  );
};
