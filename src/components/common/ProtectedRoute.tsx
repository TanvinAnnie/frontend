"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { Spinner } from "@/components/common/Spinner";
import type { PermissionName, RoleName } from "@/types/rbac";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: RoleName[];
  requiredPermissions?: PermissionName[];
}

export function ProtectedRoute({
  children,
  allowedRoles,
  requiredPermissions,
}: ProtectedRouteProps) {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();
  const { canAll } = usePermission();

  const isAuthorized = React.useMemo(() => {
    if (!user) return false;
    if (allowedRoles && !allowedRoles.includes(user.role)) return false;
    if (requiredPermissions && !canAll(requiredPermissions)) return false;
    return true;
  }, [user, allowedRoles, requiredPermissions, canAll]);

  React.useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (!isAuthorized) {
      router.replace("/access-denied");
    }
  }, [isLoading, isAuthenticated, isAuthorized, router]);

  if (isLoading || !isAuthenticated || !isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Spinner size="lg" label="Verifying access..." />
      </div>
    );
  }

  return <>{children}</>;
}
