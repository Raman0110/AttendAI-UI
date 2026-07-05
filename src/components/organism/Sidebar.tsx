import { NavLink, useLocation } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import {
  LayoutDashboard, CalendarCheck, Camera, ScanLine,
  Users, Shield, BookOpen, GraduationCap, Puzzle, Key, Blocks, Fingerprint,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import { useAppSelector } from "@/redux/hooks";

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const dashboardItem: NavItem = { label: "Dashboard", path: ROUTES.DASHBOARD, icon: <LayoutDashboard size={18} /> };
const attendanceItem: NavItem = { label: "Attendance", path: ROUTES.ATTENDANCE, icon: <CalendarCheck size={18} /> };
const faceEncodingItem: NavItem = { label: "Face Encoding", path: ROUTES.FACE_ENCODING, icon: <Camera size={18} /> };

const adminItems: NavItem[] = [
  { label: "Users", path: ROUTES.ADMIN.USERS, icon: <Users size={18} /> },
  { label: "Roles", path: ROUTES.ADMIN.ROLES, icon: <Shield size={18} /> },
  { label: "Programs", path: ROUTES.ADMIN.PROGRAMS, icon: <BookOpen size={18} /> },
  { label: "Semesters", path: ROUTES.ADMIN.SEMESTERS, icon: <GraduationCap size={18} /> },
  { label: "Modules", path: ROUTES.ADMIN.MODULES, icon: <Puzzle size={18} /> },
  { label: "Permissions", path: ROUTES.ADMIN.PERMISSIONS, icon: <Key size={18} /> },
  { label: "Module Perms", path: ROUTES.ADMIN.MODULE_PERMISSIONS, icon: <Blocks size={18} /> },
  { label: "Role Perms", path: ROUTES.ADMIN.ROLE_MODULE_PERMISSIONS, icon: <Fingerprint size={18} /> },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
  inline?: boolean;
}

const NavItemComponent = ({ item, collapsed, isActive }: { item: NavItem; collapsed: boolean; isActive: boolean }) => (
  <NavLink
    to={item.path}
    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-white/15 text-white shadow-sm"
        : "text-indigo-200/80 hover:bg-white/10 hover:text-white"
    }`}
    title={item.label}
  >
    <span className="flex-shrink-0">{item.icon}</span>
    {!collapsed && <span className="truncate">{item.label}</span>}
  </NavLink>
);

const Sidebar = ({ collapsed, onToggle, mobileOpen, onMobileClose, inline }: SidebarProps) => {
  const location = useLocation();
  const { user } = useAppSelector((s) => s.auth);
  const isAdmin = user?.role === "admin" || user?.is_superuser;
  const isTeacher = user?.role === "teacher";

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 flex-shrink-0 border-b border-white/10">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-indigo-500/30 flex-shrink-0">
          A
        </div>
        {!collapsed && (
          <span className="font-semibold text-white text-base tracking-tight">AttendAI</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4 space-y-1">
        <p className={`text-[11px] font-semibold text-indigo-300/60 uppercase tracking-widest px-3 pb-2 ${collapsed ? "text-center" : ""}`}>
          {collapsed ? "••" : "Main"}
        </p>
        <NavItemComponent item={dashboardItem} collapsed={collapsed} isActive={location.pathname === dashboardItem.path} />
        {isTeacher && (
          <NavItemComponent item={attendanceItem} collapsed={collapsed} isActive={location.pathname === attendanceItem.path} />
        )}
        {isAdmin && (
          <NavItemComponent item={faceEncodingItem} collapsed={collapsed} isActive={location.pathname === faceEncodingItem.path} />
        )}

        {isAdmin && (
          <>
            <p className={`text-[11px] font-semibold text-indigo-300/60 uppercase tracking-widest px-3 pt-5 pb-2 ${collapsed ? "text-center" : ""}`}>
              {collapsed ? "••" : "Admin"}
            </p>
            {adminItems.map((item) => (
              <NavItemComponent key={item.path} item={item} collapsed={collapsed} isActive={location.pathname === item.path} />
            ))}
          </>
        )}
      </nav>

      {/* Collapse toggle (desktop only, when inline) */}
      {inline && (
        <div className="border-t border-white/10 p-3">
          <button
            onClick={onToggle}
            className="hidden lg:flex items-center justify-center w-full p-2 rounded-xl text-indigo-300/60 hover:text-white hover:bg-white/10 transition-all duration-200"
            title={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`h-full bg-gradient-to-b from-indigo-950 via-indigo-900 to-slate-900 flex flex-col transition-all duration-300 ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      {sidebarContent}
    </div>
  );
};

export default Sidebar;
