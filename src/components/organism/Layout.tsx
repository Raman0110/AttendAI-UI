import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { Toaster } from "sonner";

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <div className="h-screen bg-[#f8fafc] flex overflow-hidden">
      {/* Desktop sidebar — part of flex flow */}
      <div className="hidden lg:flex flex-shrink-0">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed(!collapsed)}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
          inline
        />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10">
            <Sidebar
              collapsed={false}
              onToggle={() => {}}
              mobileOpen={mobileOpen}
              onMobileClose={() => setMobileOpen(false)}
              inline
            />
          </aside>
        </div>
      )}

      {/* Right side: navbar + content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar collapsed={collapsed} onMenuClick={() => setMobileOpen(true)} fluid />

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>

      <Toaster
        position="top-right"
        richColors
        toastOptions={{
          style: { borderRadius: "12px", padding: "12px 16px", fontSize: "14px" },
        }}
      />
    </div>
  );
};

export default Layout;
