"use client";

import * as React from "react";
import { LogOut, RefreshCw, Lock, Server } from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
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
import { useAuth } from "@/hooks/useAuth";
import { API_BASE_URL } from "@/lib/env";

export default function SettingsPage() {
  const { user, refreshUser, logout } = useAuth();
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  const handleRefreshSession = async () => {
    setIsRefreshing(true);
    setStatusMessage(null);
    const updated = await refreshUser();
    setIsRefreshing(false);
    setStatusMessage(
      updated
        ? "Session verified against /api/auth/me."
        : "Session verification failed."
    );
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
  };

  return (
    <DashboardLayout title="Settings" requiredPermissions={["profile:read"]}>
      <div className="space-y-6 max-w-3xl">
        {statusMessage && <Alert variant="info">{statusMessage}</Alert>}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-4 w-4 text-indigo-600" />
              Session &amp; Connection
            </CardTitle>
            <CardDescription>
              Manage your active JWT session and verify backend connectivity.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500">Backend API</span>
                <code className="text-xs font-medium text-slate-800">
                  {API_BASE_URL}
                </code>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500">Signed in as</span>
                <span className="font-medium text-slate-900">
                  {user?.email}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500">Role</span>
                <Badge variant="indigo">{user?.role}</Badge>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={handleRefreshSession}
                isLoading={isRefreshing}
              >
                <RefreshCw className="h-4 w-4" />
                Verify Session
              </Button>
              <Button
                variant="danger"
                onClick={handleLogout}
                isLoading={isLoggingOut}
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-indigo-600" />
              Password &amp; Security
            </CardTitle>
            <CardDescription>
              Update your account password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="warning" title="Password Change Unavailable">
              The backend does not expose a password-change endpoint yet (e.g.{" "}
              <code>PATCH /api/auth/password</code>). Contact an administrator
              if you need your credentials reset.
            </Alert>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
