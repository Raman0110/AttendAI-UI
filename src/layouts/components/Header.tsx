import React, { useState, useEffect } from 'react';
import { Dropdown, Avatar } from 'antd';
import { LogOut, User, Bell, Menu, KeyRound } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import type { MenuProps } from 'antd';

interface HeaderProps {
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean | React.SetStateAction<boolean>) => void;
}

export const Header: React.FC<HeaderProps> = ({ isCollapsed, setIsCollapsed }) => {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString(undefined, {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
  });

  const formattedDate = currentTime.toLocaleDateString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });

  const userFullName = user?.full_name || user?.username || 'User';
  const userRoleLabel = user?.role ? user.role.replace('_', ' ') : '';
  const userInitials = user?.full_name
    ? user.full_name.split(' ').map((n) => n.charAt(0)).join('').toUpperCase().slice(0, 2)
    : user?.username?.charAt(0).toUpperCase() || 'U';

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  const menuItems: MenuProps['items'] = [
    {
      key: 'profile',
      label: (
        <div className="px-2 py-2">
          <p className="font-semibold text-gray-900 text-sm">{userFullName}</p>
          <p className="text-xs text-gray-400 mt-0.5">{user?.email}</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-xs text-gray-400 capitalize">{userRoleLabel}</span>
          </div>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider', style: { margin: '4px 0' } },
    {
      key: 'profile',
      label: 'View Profile',
      icon: <User size={14} />,
      onClick: () => navigate(ROUTES.PROFILE),
    },
    {
      key: 'change-password',
      label: 'Change Password',
      icon: <KeyRound size={14} />,
      onClick: () => navigate(ROUTES.CHANGE_PASSWORD),
    },
    {
      key: 'logout',
      label: 'Sign Out',
      icon: <LogOut size={14} />,
      onClick: handleLogout,
      danger: true,
    },
  ];

  return (
    <header className="h-16 shrink-0 bg-surface border-b border-border-main flex items-center justify-between px-4 lg:px-6 z-10 relative select-none shadow-sm min-w-0">
      <div className="flex items-center gap-2 sm:gap-4 min-w-0 shrink-0">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex p-1.5 rounded-lg border border-brand-primary/20 bg-brand-primary/5 text-brand-primary hover:bg-brand-primary/10 hover:border-brand-primary/40 transition-all items-center justify-center cursor-pointer shrink-0"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          <Menu size={16} />
        </button>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors shrink-0"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>

        <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 border border-border-main/60 bg-black/[0.02] rounded-xl shadow-sm">
          <div className="flex items-center gap-2 text-[11px] font-bold font-sans tracking-wide tabular-nums">
            <span className="text-text-main text-xs font-black">{formattedTime}</span>
            <span className="text-border-main text-xs font-normal">|</span>
            <span className="text-text-muted uppercase text-[10px]">{formattedDate}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-xl border border-border-main bg-surface text-text-muted hover:text-text-main hover:border-text-muted transition-all cursor-pointer">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-secondary rounded-full ring-2 ring-sidebar-bg" />
        </button>

        <Dropdown menu={{ items: menuItems }} placement="bottomRight" trigger={['click']}>
          <button className="flex items-center gap-3 py-1.5 px-3 rounded-xl border border-border-main bg-surface hover:bg-gray-50 transition-all cursor-pointer shadow-sm">
            <div className="flex-col text-right hidden sm:flex">
              <span className="text-xs font-bold text-text-main leading-tight">{userFullName}</span>
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider leading-tight mt-0.5">{userRoleLabel}</span>
            </div>
            <Avatar size={34} icon={<User size={16} />} className="bg-brand-primary/10 border border-brand-primary/30 shadow-sm" />
          </button>
        </Dropdown>
      </div>
    </header>
  );
};
