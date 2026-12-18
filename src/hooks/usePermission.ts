"use client";

import * as React from "react";
import { useAuth } from "@/hooks/useAuth";
import { getPermissionsForRole, hasPermission } from "@/lib/rbac";
import type { PermissionName } from "@/types/rbac";

export function usePermission() {
  const { user } = useAuth();
  const role = user?.role ?? null;

  const permissions = React.useMemo(
    () => getPermissionsForRole(role),
    [role]
  );

  const can = React.useCallback(
    (permission: PermissionName) => hasPermission(role, permission),
    [role]
  );

  const canAny = React.useCallback(
    (required: PermissionName[]) =>
      required.some((permission) => hasPermission(role, permission)),
    [role]
  );

  const canAll = React.useCallback(
    (required: PermissionName[]) =>
      required.every((permission) => hasPermission(role, permission)),
    [role]
  );

  return {
    role,
    permissions,
    can,
    canAny,
    canAll,
  };
}
