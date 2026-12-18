import type { PermissionName, RoleName } from "@/types/rbac";
import { getRoleDashboardPath } from "@/lib/rbac";

export type NavIconName =
  | "dashboard"
  | "users"
  | "roles"
  | "permissions"
  | "profile"
  | "settings";

export interface NavItem {
  label: string;
  href: string;
  icon: NavIconName;
  requiredPermission?: PermissionName;
  allowedRoles?: RoleName[];
}

export function getNavigationItems(role: RoleName): NavItem[] {
  const dashboardHref = getRoleDashboardPath(role);

  return [
    {
      label: "Dashboard",
      href: dashboardHref,
      icon: "dashboard",
    },
    {
      label: "User Management",
      href: "/admin/users",
      icon: "users",
      requiredPermission: "users:read",
    },
    {
      label: "Role Overview",
      href: "/admin/roles",
      icon: "roles",
      requiredPermission: "roles:read",
    },
    {
      label: "Permission Overview",
      href: "/admin/permissions",
      icon: "permissions",
      requiredPermission: "roles:read",
    },
    {
      label: "Profile",
      href: "/profile",
      icon: "profile",
      requiredPermission: "profile:read",
    },
    {
      label: "Settings",
      href: "/settings",
      icon: "settings",
      requiredPermission: "profile:read",
    },
  ];
}
