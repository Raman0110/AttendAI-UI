import type { ComponentType, ReactNode } from 'react';

export interface RouteMeta {
  label?: string;
  icon?: ReactNode;
  hideInMenu?: boolean;
  section?: 'top' | 'bottom';
  auth?: boolean;
  roles?: string[];
  sidebarType?: 'link' | 'dropdown';
}

export interface RouteDefinition {
  path?: string;
  element?: ComponentType;
  children?: RouteDefinition[];
  index?: boolean;
  meta?: RouteMeta;
}

export interface FlatRouteEntry {
  path: string;
  element: ComponentType;
  meta?: RouteMeta;
}

export interface NavItem {
  to?: string;
  label: string;
  icon?: ReactNode;
  children?: NavItem[];
}
