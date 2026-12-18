import type { PermissionName, RoleName } from "@/types/rbac";

export interface RoleDefinition {
  name: RoleName;
  description: string;
  isSystemRole: boolean;
  permissions: readonly PermissionName[];
}

export interface PermissionDefinition {
  name: PermissionName;
  resource: "users" | "roles" | "content" | "reports" | "profile";
  action: string;
  description: string;
}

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

export const ROLE_DEFINITIONS: readonly RoleDefinition[] = [
  {
    name: "admin",
    description: "Full system access",
    isSystemRole: true,
    permissions: ROLE_PERMISSIONS.admin,
  },
  {
    name: "manager",
    description: "Manage users and view reports",
    isSystemRole: true,
    permissions: ROLE_PERMISSIONS.manager,
  },
  {
    name: "editor",
    description: "Manage application content",
    isSystemRole: true,
    permissions: ROLE_PERMISSIONS.editor,
  },
  {
    name: "user",
    description: "Standard user access",
    isSystemRole: true,
    permissions: ROLE_PERMISSIONS.user,
  },
];

export const PERMISSION_DEFINITIONS: readonly PermissionDefinition[] = [
  { name: "users:create", resource: "users", action: "create", description: "Create users" },
  { name: "users:read", resource: "users", action: "read", description: "View users" },
  { name: "users:update", resource: "users", action: "update", description: "Update users" },
  { name: "users:delete", resource: "users", action: "delete", description: "Delete users" },
  { name: "roles:create", resource: "roles", action: "create", description: "Create roles" },
  { name: "roles:read", resource: "roles", action: "read", description: "View roles" },
  { name: "roles:update", resource: "roles", action: "update", description: "Update roles" },
  { name: "roles:delete", resource: "roles", action: "delete", description: "Delete roles" },
  { name: "roles:manage", resource: "roles", action: "manage", description: "Manage role permissions" },
  { name: "content:create", resource: "content", action: "create", description: "Create content" },
  { name: "content:read", resource: "content", action: "read", description: "View content" },
  { name: "content:update", resource: "content", action: "update", description: "Update content" },
  { name: "content:delete", resource: "content", action: "delete", description: "Delete content" },
  { name: "reports:read", resource: "reports", action: "read", description: "View reports" },
  { name: "profile:read", resource: "profile", action: "read", description: "View own profile" },
  { name: "profile:update", resource: "profile", action: "update", description: "Update own profile" },
];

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
