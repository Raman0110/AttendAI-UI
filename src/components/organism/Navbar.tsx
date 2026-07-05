import { LogOut, User, Menu, Bell } from "lucide-react";
import { Dropdown, Avatar } from "antd";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout } from "@/redux/slices/authSlice";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import type { MenuProps } from "antd";

interface NavbarProps {
  collapsed: boolean;
  onMenuClick: () => void;
  fluid?: boolean;
}

const Navbar = ({ onMenuClick }: NavbarProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((s) => s.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate(ROUTES.LOGIN);
  };

  const menuItems: MenuProps["items"] = [
    {
      key: "profile",
      label: (
        <div className="px-2 py-2">
          <p className="font-semibold text-gray-900 text-sm">{user?.full_name || user?.username}</p>
          <p className="text-xs text-gray-400 mt-0.5">{user?.email}</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-xs text-gray-400 capitalize">{user?.role}</span>
          </div>
        </div>
      ),
      disabled: true,
    },
    { type: "divider", style: { margin: "4px 0" } },
    {
      key: "logout",
      label: "Sign Out",
      icon: <LogOut size={14} />,
      onClick: handleLogout,
      danger: true,
    },
  ];

  return (
    <header className="h-16 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex-shrink-0 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
        >
          <Menu size={20} />
        </button>
        <div>
          <p className="text-sm text-gray-400">
            Welcome back, <span className="text-gray-800 font-semibold">{user?.full_name || user?.username}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button className="relative p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>

        <Dropdown menu={{ items: menuItems }} placement="bottomRight" trigger={["click"]}>
          <button className="flex items-center gap-2.5 p-1.5 pr-3 rounded-xl hover:bg-gray-100 transition-all">
            <Avatar size={34} icon={<User size={16} />} className="bg-gradient-to-br from-indigo-500 to-purple-600 shadow-sm" />
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-gray-700 leading-tight">{user?.username}</p>
              <p className="text-[11px] text-gray-400 capitalize">{user?.role}</p>
            </div>
          </button>
        </Dropdown>
      </div>
    </header>
  );
};

export default Navbar;
