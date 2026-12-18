import type { PermissionName, RoleName } from "@/types/rbac";

/**
 * Matches backend seeded role permissions in auth-rbac-backend/src/seed.ts.
 * Used strictly for frontend UI/navigation gating; backend authorize() remains authoritative.
 */
export const ROLE_PERMISSIONS: Record<RoleName, readonly PermissionName[]> = {
  admin: [
    "users:create",
    "users:read",
    "users:update",
    "users:delete",
    "roles:create",
    "roles:read",
    "roles:update",
    "roles:delete",
    "roles:manage",
    "content:create",
    "content:read",
    "content:update",
    "content:delete",
    "reports:read",
    "profile:read",
    "profile:update",
  ],
  manager: [
    "users:read",
    "users:update",
    "reports:read",
    "profile:read",
    "profile:update",
  ],
  editor: [
    "content:create",
    "content:read",
    "content:update",
    "content:delete",
    "profile:read",
    "profile:update",
  ],
  user: ["profile:read", "profile:update"],
};

export function getPermissionsForRole(
  role?: RoleName | null
): readonly PermissionName[] {
  if (!role) return [];
  return ROLE_PERMISSIONS[role] ?? [];
}

export function hasPermission(
  role: RoleName | null | undefined,
  permission: PermissionName
): boolean {
  return getPermissionsForRole(role).includes(permission);
}

export function getRoleDashboardPath(role: RoleName): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "manager":
      return "/manager";
    case "editor":
      return "/editor";
    case "user":
    default:
      return "/user";
  }
}
