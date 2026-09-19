import React, { useState, useEffect } from 'react';
import { Dropdown, Avatar, List, Tag, Button, Popover } from 'antd';
import { LogOut, User, Bell, Menu, KeyRound, Check, CheckCheck } from 'lucide-react';
import { ThemeToggle } from '@/components/atoms/common/ThemeToggle';
import { useAuthStore } from '@/stores/authStore';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { useNotifications, useUnreadCount, useMarkRead, useMarkAllRead } from '@/hooks/queries/useNotifications';
import { useNotificationWs } from '@/hooks/useNotificationWs';
import { useQueryClient } from '@tanstack/react-query';
import type { MenuProps } from 'antd';

interface HeaderProps {
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean | React.SetStateAction<boolean>) => void;
}

export const Header: React.FC<HeaderProps> = ({ isCollapsed, setIsCollapsed }) => {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const queryClient = useQueryClient();
  const sessionExpired = useAuthStore((s) => s.sessionExpired);

  useEffect(() => {
    setNotifOpen(false);
    queryClient.removeQueries({ queryKey: ["notifications"] });
    if (user?.id) queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }, [user?.id, queryClient]);

  // Hybrid: WS real-time + polling fallback — disabled when session expired to avoid 401 loop
  useNotificationWs(!!user && !sessionExpired);
  const { data: unreadRes } = useUnreadCount(!!user && !sessionExpired);
  const unreadCount = (unreadRes as any)?.data?.count ?? 0;
  const { data: notifRes, isLoading: notifLoading, isFetching: notifFetching } = useNotifications({ limit: 10 }, !sessionExpired);
  // Prevent flash of previous user's data: when user.id changes, data for new key is empty until refetch; treat fetching as loading
  const notifications = (notifRes as any)?.data ?? [];
  const isNotifEmptyDuringSwitch = !notifRes && notifFetching;
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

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
      key: 'user-info',
      label: (
        <div className="px-2 py-2">
          <p className="font-semibold text-text-main text-sm">{userFullName}</p>
          <p className="text-xs text-text-muted mt-0.5">{user?.email}</p>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-xs text-text-muted capitalize">{userRoleLabel}</span>
          </div>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider', style: { margin: '4px 0' } },
    {
      key: 'view-profile',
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
          className="lg:hidden p-2 rounded-lg text-text-muted hover:bg-bg-app transition-colors shrink-0"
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
        <ThemeToggle />
        <Popover
          open={notifOpen}
          onOpenChange={setNotifOpen}
          trigger="click"
          placement="bottomRight"
          arrow={false}
          overlayInnerStyle={{ padding: 0 }}
          content={
            <div className="bg-surface rounded-2xl shadow-xl border border-border-main w-80 md:w-96 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border-main">
                <h4 className="font-semibold text-sm text-text-main">Notifications</h4>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text-muted">{unreadCount} unread</span>
                  {unreadCount > 0 && (
                    <Button size="small" type="text" icon={<CheckCheck size={14} />} onClick={() => markAllRead.mutate()} loading={markAllRead.isPending}>Mark all read</Button>
                  )}
                </div>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifLoading || isNotifEmptyDuringSwitch ? (
                  <div className="p-8 text-center text-sm text-text-muted">Loading...</div>
                ) : notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell size={24} className="mx-auto text-gray-200 mb-2" />
                    <p className="text-sm text-text-muted">No notifications</p>
                    <p className="text-xs text-text-muted mt-1">Absent/late, leave updates & notices will appear here</p>
                  </div>
                ) : (
                  <List
                    dataSource={notifications}
                    split={false}
                    renderItem={(item: any) => {
                      const iconMap: Record<string, string> = { absent: "❗", late: "⏰", leave_request: "📝", leave_approved: "✅", leave_rejected: "❌", notice: "📢" };
                      const colorMap: Record<string, string> = { absent: "red", late: "orange", leave_request: "blue", leave_approved: "green", leave_rejected: "red", notice: "purple" };
                      return (
                        <div
                          onClick={async () => {
                            if (!item.is_read) {
                              try { await markRead.mutateAsync(item.id); } catch {}
                            }
                            // Force fresh data on target page before navigation (no manual refresh needed)
                            queryClient.invalidateQueries();
                            if (item.link) navigate(item.link);
                            setNotifOpen(false);
                          }}
                           className={`flex gap-3 px-4 py-3 hover:bg-bg-app cursor-pointer transition-colors border-b border-gray-50 last:border-0 ${!item.is_read ? "bg-brand-primary/10" : "bg-surface"}`}
                        >
                          <div className="w-8 h-8 rounded-full bg-bg-app flex items-center justify-center shrink-0 mt-0.5 text-sm">
                            {iconMap[item.type] || "🔔"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm leading-tight ${!item.is_read ? "font-semibold text-text-main" : "font-medium text-text-main"}`}>{item.title}</p>
                            {item.body && <p className="text-xs text-text-muted line-clamp-2 mt-0.5">{item.body}</p>}
                            <div className="flex items-center gap-2 mt-1.5">
                              <Tag color={colorMap[item.type] || "default"} className="!text-[10px] !leading-none !py-0 !px-1.5 !m-0">{item.type}</Tag>
                              <span className="text-[11px] text-text-muted">{new Date(item.created_date).toLocaleString()}</span>
                            </div>
                          </div>
                          <div className="w-6 flex justify-center shrink-0 pt-1">
                            {!item.is_read ? <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full ring-4 ring-indigo-50" /> : <Check size={14} className="text-text-muted" />}
                          </div>
                        </div>
                      );
                    }}
                  />
                )}
              </div>
              <div className="border-t border-border-main p-2 bg-bg-app/50">
                <Button type="text" block size="small" onClick={() => { setNotifOpen(false); navigate(ROUTES.NOTIFICATIONS); }}>
                  View all notifications
                </Button>
              </div>
            </div>
          }
        >
          <button className="relative p-2 rounded-xl border border-border-main bg-surface text-text-muted hover:text-text-main hover:border-text-muted transition-all cursor-pointer">
            <Bell size={16} />
            {unreadCount > 0 ? (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">{unreadCount > 99 ? "99+" : unreadCount}</span>
            ) : (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-gray-300 rounded-full ring-2 ring-white" />
            )}
          </button>
        </Popover>

        <Dropdown menu={{ items: menuItems }} placement="bottomRight" trigger={['click']}>
          <button className="flex items-center gap-3 py-1.5 px-3 rounded-xl border border-border-main bg-surface hover:bg-bg-app transition-all cursor-pointer shadow-sm">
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
