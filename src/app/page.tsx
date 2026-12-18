"use client";

import * as React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  LogIn,
  UserPlus,
  LogOut,
  RefreshCw,
  Shield,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Alert } from "@/components/common/Alert";
import { Spinner } from "@/components/common/Spinner";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { apiClient, parseApiError } from "@/lib/api";
import { API_BASE_URL } from "@/lib/env";
import { getRoleDashboardPath } from "@/lib/rbac";

export default function HomePage() {
  const { user, isLoading, isAuthenticated, logout, refreshUser } = useAuth();
  const { permissions } = usePermission();

  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [rbacStatus, setRbacStatus] = React.useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);
  const [isTestingRbac, setIsTestingRbac] = React.useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
  };

  const handleTestRbac = async () => {
    setIsTestingRbac(true);
    setRbacStatus(null);
    try {
      const response = await apiClient.get<{
        success: boolean;
        message: string;
      }>("/api/rbac/users");
      setRbacStatus({
        variant: "success",
        message: response.data.message,
      });
    } catch (error) {
      const parsed = parseApiError(error);
      setRbacStatus({
        variant: "error",
        message: `${parsed.status ?? "Error"}: ${parsed.message}`,
      });
    } finally {
      setIsTestingRbac(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-semibold text-slate-900">
                RBAC Console
              </span>
              <span className="ml-2 text-xs text-slate-500">v0.1.0</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isLoading ? (
              <Spinner size="sm" />
            ) : isAuthenticated && user ? (
              <>
                <Badge variant="indigo">{user.role}</Badge>
                <Link href={getRoleDashboardPath(user.role)}>
                  <Button variant="primary" size="sm">
                    Open Dashboard
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  isLoading={isLoggingOut}
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm">
                    <UserPlus className="h-4 w-4" />
                    Register
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" label="Restoring session..." />
          </div>
        ) : isAuthenticated && user ? (
          <div className="space-y-6">
            <div>
              <Badge variant="success" className="mb-2">
                Authenticated Session Active
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                Welcome, {user.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Signed in as <span className="font-medium">{user.email}</span>{" "}
                with role <span className="font-semibold">{user.role}</span>.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Session &amp; Token Actions</CardTitle>
                  <CardDescription>
                    Verify `/api/auth/me` (with automatic token refresh) and
                    test RBAC endpoint `/api/rbac/users`.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void refreshUser()}
                    >
                      <RefreshCw className="h-4 w-4" />
                      Refresh Session
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleTestRbac}
                      isLoading={isTestingRbac}
                    >
                      <Shield className="h-4 w-4" />
                      Test /api/rbac/users
                    </Button>
                  </div>

                  {rbacStatus && (
                    <Alert variant={rbacStatus.variant}>
                      {rbacStatus.message}
                    </Alert>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Role Permissions ({user.role})</CardTitle>
                  <CardDescription>
                    UI permissions mapped for your current role.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {permissions.map((permission) => (
                      <Badge key={permission} variant="neutral">
                        {permission}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl">
            <Badge variant="neutral" className="mb-3">
              API Target: {API_BASE_URL}
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Authentication &amp; Role-Based Access Control
            </h1>
            <p className="mt-3 text-base text-slate-600">
              Sign in or create an account to test AuthContext, automatic JWT
              refresh, and role-based access control.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/login">
                <Button variant="primary" size="lg">
                  <LogIn className="h-4 w-4" />
                  Go to Login
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="outline" size="lg">
                  <UserPlus className="h-4 w-4" />
                  Create Account
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
