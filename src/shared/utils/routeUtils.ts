import type { RouteDefinition, FlatRouteEntry, NavItem } from '@/types/route.types';

export function normalizePath(path: string): string {
  let normalized = path.startsWith('/') ? path : '/' + path;
  if (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  return normalized.replace(/\/+/g, '/');
}

export function flattenRoutes(routes: RouteDefinition[], parentPath = ''): FlatRouteEntry[] {
  const flat: FlatRouteEntry[] = [];
  for (const route of routes) {
    let currentPath = parentPath;
    if (route.path !== undefined) {
      if (route.path.startsWith('/')) {
        currentPath = route.path;
      } else {
        currentPath = parentPath ? `${parentPath}/${route.path}` : route.path;
      }
    }
    if (route.path !== undefined && route.element) {
      flat.push({ path: normalizePath(currentPath), element: route.element, meta: route.meta });
    }
    if (route.children) {
      flat.push(...flattenRoutes(route.children, currentPath));
    }
  }
  return flat;
}

export function getRouteLabel(
  pathname: string,
  routes?: RouteDefinition[],
  parentPath = '',
): string | undefined {
  if (!routes) return undefined;
  const normalized = normalizePath(pathname);
  for (const route of routes) {
    let currentPath = parentPath;
    if (route.path !== undefined) {
      if (route.path.startsWith('/')) {
        currentPath = route.path;
      } else {
        currentPath = parentPath ? `${parentPath}/${route.path}` : route.path;
      }
    }
    if (route.path !== undefined && normalizePath(currentPath) === normalized) {
      return route.meta?.label;
    }
    if (route.children) {
      const found = getRouteLabel(pathname, route.children, currentPath);
      if (found) return found;
    }
  }
}

export function buildNavItems(
  routes: RouteDefinition[],
  userRole?: string | null,
  parentPath = '',
): { top: NavItem[]; bottom: NavItem[] } {
  const top: NavItem[] = [];
  const bottom: NavItem[] = [];

  for (const route of routes) {
    if (route.meta?.hideInMenu) continue;

    const routeRoles = route.meta?.roles;
    if (routeRoles && routeRoles.length > 0 && userRole && !routeRoles.includes(userRole)) {
      continue;
    }

    let currentPath = parentPath;
    if (route.path !== undefined) {
      if (route.path.startsWith('/')) {
        currentPath = route.path;
      } else {
        currentPath = parentPath ? `${parentPath}/${route.path}` : route.path;
      }
    }

    const hasChildren = route.children && route.children.length > 0;
    const sidebarType = route.meta?.sidebarType || (hasChildren && route.meta?.label ? 'dropdown' : 'link');

    if (sidebarType === 'dropdown' && hasChildren && route.meta?.label) {
      const childrenItems: NavItem[] = [];
      for (const child of route.children!) {
        if (child.meta?.hideInMenu) continue;
        const childRoles = child.meta?.roles;
        if (childRoles && childRoles.length > 0 && userRole && !childRoles.includes(userRole)) {
          continue;
        }
        if (!child.meta?.label) continue;
        const childPath = child.path !== undefined
          ? (child.path.startsWith('/') ? child.path : (currentPath ? `${currentPath}/${child.path}` : child.path))
          : currentPath;
        childrenItems.push({
          to: normalizePath(childPath),
          label: child.meta.label,
          icon: child.meta.icon,
        });
      }
      if (childrenItems.length > 0) {
        const group: NavItem = {
          label: route.meta.label,
          icon: route.meta.icon,
          children: childrenItems,
        };
        (route.meta.section === 'bottom' ? bottom : top).push(group);
      }
    } else if (sidebarType === 'link' && route.meta?.label) {
      const item: NavItem = {
        to: normalizePath(currentPath),
        label: route.meta.label,
        icon: route.meta.icon,
      };
      (route.meta.section === 'bottom' ? bottom : top).push(item);
    } else if (hasChildren) {
      const nested = buildNavItems(route.children!, userRole, currentPath);
      top.push(...nested.top);
      bottom.push(...nested.bottom);
    }
  }
  return { top, bottom };
}
