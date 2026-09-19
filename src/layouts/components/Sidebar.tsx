import React, { useState, useRef, useEffect, useMemo } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { buildNavItems } from '@/shared/utils/routeUtils';
import { protectedRoutes } from '@/config/routes.config';
import type { NavItem } from '@/types/route.types';

interface SidebarProps {
  isCollapsed: boolean;
}

const SidebarItem: React.FC<{ item: NavItem; isCollapsed: boolean; depth?: number }> = ({ item, isCollapsed, depth = 0 }) => {
  const location = useLocation();
  const hasActiveChild = item.children?.some(child => child.to && location.pathname.startsWith(child.to));
  const [isOpen, setIsOpen] = useState(hasActiveChild || false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isCurrentlyOpen = isOpen;

  useEffect(() => { setIsOpen(false); }, [isCollapsed]);

  useEffect(() => {
    if (hasActiveChild) setIsOpen(true);
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [isOpen]);

  const hasChildren = item.children && item.children.length > 0;

  const baseClass = `w-full flex items-center py-2.5 rounded-xl text-xs font-bold transition-all duration-200 border cursor-pointer select-none`;
  const activeClass = `bg-surface/20 border-white/30 text-white shadow-sm`;
  const inactiveClass = `bg-transparent border-transparent text-white/70 hover:bg-surface/10 hover:text-white`;

  const layoutAlignment = isCollapsed ? 'justify-center px-0' : 'justify-between px-3';
  const innerGapAlignment = isCollapsed ? 'justify-center' : 'gap-3';

  if (hasChildren) {
    return (
      <div ref={containerRef} className="relative group flex flex-col gap-1 w-full">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`${baseClass} ${layoutAlignment} ${hasActiveChild ? activeClass : inactiveClass}`}
          style={{ paddingLeft: isCollapsed ? undefined : `${depth * 0.5 + 0.75}rem` }}
        >
          <div className={`flex items-center min-w-0 w-full ${innerGapAlignment}`}>
            <div className={hasActiveChild ? 'text-white' : 'text-white/70 group-hover:text-white'}>
              {item.icon}
            </div>
            <span className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap ${isCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-40 opacity-100'}`}>
              {item.label}
            </span>
          </div>
          <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-5 opacity-100 ml-1'}`}>
            <ChevronRight size={12} className={`transition-transform ${isCurrentlyOpen ? 'rotate-90' : ''} text-white/70 shrink-0`} />
          </div>
        </button>

        {!isCollapsed && (
          <div className={`grid transition-all duration-300 ease-in-out ${isCurrentlyOpen ? 'grid-rows-[1fr] opacity-100 mt-0.5' : 'grid-rows-[0fr] opacity-0 pointer-events-none'}`}>
            <div className="overflow-hidden min-h-0 flex flex-col gap-1 border-l border-white/20 ml-5 pl-1.5">
              {item.children!.map((child) => (
                <SidebarItem key={child.to || child.label} item={child} isCollapsed={isCollapsed} depth={depth + 1} />
              ))}
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className={`absolute left-full top-0 pl-2 w-52 z-30 select-none transition-all duration-200 ease-out transform ${isOpen ? 'pointer-events-auto opacity-100 translate-x-0 flex' : 'pointer-events-none opacity-0 -translate-x-2 group-hover:pointer-events-auto group-hover:opacity-100 group-hover:translate-x-0 flex'} flex-col`}>
            <div className="bg-surface border border-border-main rounded-xl p-1.5 shadow-xl flex flex-col gap-0.5">
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-text-muted border-b border-border-main/40 mb-1">{item.label}</div>
              {item.children!.map((child) => (
                <NavLink key={child.to} to={child.to!}
                  className={({ isActive }) => `flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${isActive ? 'bg-sidebar-bg/10 border-sidebar-bg/20 text-sidebar-bg' : 'bg-transparent border-transparent text-text-muted hover:bg-surface/80 hover:text-text-main'}`}
                >
                  {child.icon}
                  <span className="truncate">{child.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const isItemActive = item.to ? location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to + '/')) : false;

  return (
    <div ref={containerRef} className="relative group w-full">
      <NavLink
        to={item.to!}
        className={`${baseClass} ${layoutAlignment} ${isItemActive ? activeClass : inactiveClass}`}
        style={{ paddingLeft: isCollapsed ? undefined : `${depth * 0.5 + 0.75}rem` }}
      >
        <div className={`flex items-center min-w-0 w-full ${innerGapAlignment}`}>
          <div className={`transition-colors ${isItemActive ? 'text-white' : 'text-white/70 group-hover:text-white'}`}>
            {item.icon}
          </div>
          <span className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap ${isCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-40 opacity-100'}`}>
            {item.label}
          </span>
        </div>
      </NavLink>
      {isCollapsed && (
        <div className="absolute left-full top-1/2 -translate-y-1/2 pl-2 pointer-events-none opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 ease-out z-30 select-none">
          <div className="px-2.5 py-1.5 bg-surface border border-border-main rounded-lg text-xs font-bold text-text-main shadow-lg whitespace-nowrap">{item.label}</div>
        </div>
      )}
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed }) => {
  const user = useAuthStore((s) => s.user);
  const role = user?.role || null;
  const navigate = useNavigate();

  const nav = useMemo(() => buildNavItems(protectedRoutes, role), [role]);
  const allNavItems = useMemo(() => [...nav.top, ...nav.bottom], [nav]);

  return (
    <aside className={`h-full shadow-sm bg-sidebar-bg border-r border-sidebar-bg/20 flex flex-col z-20 transition-all duration-300 ease-in-out select-none shrink-0 ${isCollapsed ? 'w-16 min-w-16 max-w-16' : 'w-60 min-w-[15rem] max-w-[15rem]'}`}>
      <button
        onClick={() => navigate('/dashboard')}
        className="h-16 shrink-0 border-b border-white/10 shadow-sm flex items-center justify-center gap-2 px-2 overflow-hidden cursor-pointer"
        title="AttendAI — Dashboard"
      >
        <img src="/favicon.png" alt="AttendAI" className="w-9 h-9 rounded-full object-cover shrink-0" />
        {!isCollapsed && (
          <span className="font-bold text-lg text-white whitespace-nowrap">
            Attend<span className="text-indigo-300">AI</span>
          </span>
        )}
      </button>

      <div className={`flex-1 flex flex-col min-h-0 ${isCollapsed ? 'overflow-visible' : 'overflow-hidden'}`}>
        <div className={`flex flex-col gap-1 mt-2 p-2 ${isCollapsed ? 'overflow-visible' : 'overflow-y-auto overflow-x-hidden custom-sidebar-scrollbar'}`}>
          {(allNavItems as NavItem[]).map((link) => (
            <SidebarItem key={link.to || link.label} item={link} isCollapsed={isCollapsed} />
          ))}
        </div>
      </div>
    </aside>
  );
};
