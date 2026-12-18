"use client";

import * as React from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  UserX,
  FileBarChart2,
  ArrowRight,
  Shield,
} from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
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
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/Skeleton";
import { userService } from "@/services/user.service";
import { parseApiError } from "@/lib/api";
import { apiClient } from "@/lib/api";
import type { PopulatedUser } from "@/types/rbac";

export default function ManagerDashboardPage() {
  const [users, setUsers] = React.useState<PopulatedUser[]>([]);
  const [totalUsers, setTotalUsers] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [rbacCheck, setRbacCheck] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [usersRes, rbacRes] = await Promise.all([
          userService.getAllUsers({ page: 1, limit: 100 }),
          apiClient.get<{ success: boolean; message: string }>(
            "/api/rbac/users"
          ),
        ]);

        if (!cancelled) {
          setUsers(usersRes.data.users);
          setTotalUsers(usersRes.data.pagination.totalUsers);
          setRbacCheck(rbacRes.data.message);
        }
      } catch (err) {
        if (!cancelled) {
          setError(parseApiError(err).message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const activeCount = users.filter((u) => u.isActive).length;
  const inactiveCount = users.filter((u) => !u.isActive).length;
  const recentUsers = users.slice(0, 5);

  return (
    <DashboardLayout title="Manager Dashboard" allowedRoles={["manager"]}>
      <div className="space-y-6">
        {error && (
          <Alert variant="error" title="Unable to load manager data">
            {error}
          </Alert>
        )}

        {rbacCheck && (
          <Alert variant="info" title="RBAC Verification (users:read)">
            {rbacCheck}
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Users"
            value={totalUsers}
            description="Accessible user accounts"
            icon={<Users className="h-5 w-5" />}
            isLoading={isLoading}
          />
          <StatCard
            title="Active Users"
            value={activeCount}
            description="Currently active"
            icon={<UserCheck className="h-5 w-5" />}
            isLoading={isLoading}
          />
          <StatCard
            title="Inactive Users"
            value={inactiveCount}
            description="Deactivated accounts"
            icon={<UserX className="h-5 w-5" />}
            isLoading={isLoading}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle>Team &amp; User Directory</CardTitle>
                <CardDescription>
                  View and update user details (users:read, users:update).
                </CardDescription>
              </div>
              <Link href="/admin/users">
                <Button variant="outline" size="sm">
                  Manage Users
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>

            {isLoading ? (
              <TableSkeleton rows={5} />
            ) : recentUsers.length === 0 ? (
              <CardContent>
                <EmptyState
                  title="No users available"
                  description="No users were returned by the backend."
                />
              </CardContent>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-y border-slate-200 bg-slate-50/70 text-xs font-medium uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">User</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50/60">
                        <td className="px-6 py-3.5">
                          <p className="font-medium text-slate-900">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge variant="indigo">
                            {u.role?.name ?? "unknown"}
                          </Badge>
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge variant={u.isActive ? "success" : "danger"}>
                            {u.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link href={`/admin/users/${u._id}`}>
                            <Button variant="ghost" size="sm">
                              View
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Reports Module</CardTitle>
              <CardDescription>
                Permission: <code className="text-xs">reports:read</code>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <EmptyState
                icon={<FileBarChart2 className="h-6 w-6" />}
                title="Reports API Unavailable"
                description="Your role includes reports:read, but no /api/reports endpoint is implemented on the backend yet."
              />
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-500 flex items-center gap-2">
                <Shield className="h-4 w-4 text-indigo-600 shrink-0" />
                <span>
                  Create and Delete user actions are restricted to Admin.
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
