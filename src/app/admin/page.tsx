"use client";

import * as React from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  UserX,
  Shield,
  UserPlus,
  ArrowRight,
  KeyRound,
} from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  RoleDistributionChart,
  type RoleChartDatum,
} from "@/components/dashboard/RoleDistributionChart";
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
import { CreateUserModal } from "@/components/users/CreateUserModal";
import { userService } from "@/services/user.service";
import { parseApiError } from "@/lib/api";
import type { PopulatedUser, RoleName } from "@/types/rbac";

const ALL_ROLES: RoleName[] = ["admin", "manager", "editor", "user"];

export default function AdminDashboardPage() {
  const [users, setUsers] = React.useState<PopulatedUser[]>([]);
  const [totalUsers, setTotalUsers] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);

  const [reloadKey, setReloadKey] = React.useState(0);

  const loadDashboardData = React.useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  React.useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const firstPage = await userService.getAllUsers({ page: 1, limit: 100 });
        let collected = [...firstPage.data.users];
        const { totalPages, totalUsers: total } = firstPage.data.pagination;

        if (totalPages > 1) {
          const pagePromises = [];
          for (let p = 2; p <= totalPages; p++) {
            pagePromises.push(userService.getAllUsers({ page: p, limit: 100 }));
          }
          const responses = await Promise.all(pagePromises);
          for (const res of responses) {
            collected = collected.concat(res.data.users);
          }
        }

        if (!cancelled) {
          setUsers(collected);
          setTotalUsers(total);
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

    void run();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const activeCount = users.filter((u) => u.isActive).length;
  const inactiveCount = users.filter((u) => !u.isActive).length;

  const roleDistribution: RoleChartDatum[] = ALL_ROLES.map((roleName) => ({
    role: roleName,
    label: roleName.charAt(0).toUpperCase() + roleName.slice(1),
    count: users.filter((u) => u.role?.name === roleName).length,
  }));

  const recentUsers = users.slice(0, 5);

  return (
    <DashboardLayout title="Admin Dashboard" allowedRoles={["admin"]}>
      <div className="space-y-6">
        {error && (
          <Alert variant="error" title="Failed to load dashboard metrics">
            {error}
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Users"
            value={totalUsers}
            description="Registered accounts"
            icon={<Users className="h-5 w-5" />}
            isLoading={isLoading}
          />
          <StatCard
            title="Active Users"
            value={activeCount}
            description="Enabled accounts"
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
          <StatCard
            title="System Roles"
            value={roleDistribution.filter((r) => r.count > 0).length}
            description="Roles with assigned users"
            icon={<Shield className="h-5 w-5" />}
            isLoading={isLoading}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Role Distribution</CardTitle>
              <CardDescription>
                Live breakdown of user accounts across system roles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-64 flex items-center justify-center text-sm text-slate-400">
                  Loading chart...
                </div>
              ) : users.length === 0 ? (
                <EmptyState
                  title="No user data available"
                  description="Create or seed users to view role distribution."
                />
              ) : (
                <RoleDistributionChart data={roleDistribution} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Common administrative workflows
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full justify-start"
                onClick={() => setIsCreateOpen(true)}
              >
                <UserPlus className="h-4 w-4" />
                Create New User
              </Button>
              <Link href="/admin/users" className="block">
                <Button variant="outline" className="w-full justify-between">
                  <span className="inline-flex items-center gap-2">
                    <Users className="h-4 w-4 text-slate-500" />
                    Manage All Users
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Button>
              </Link>
              <Link href="/admin/roles" className="block">
                <Button variant="outline" className="w-full justify-between">
                  <span className="inline-flex items-center gap-2">
                    <Shield className="h-4 w-4 text-slate-500" />
                    Role Overview
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Button>
              </Link>
              <Link href="/admin/permissions" className="block">
                <Button variant="outline" className="w-full justify-between">
                  <span className="inline-flex items-center gap-2">
                    <KeyRound className="h-4 w-4 text-slate-500" />
                    Permission Overview
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Recent Users</CardTitle>
              <CardDescription>
                Latest accounts sorted by registration date.
              </CardDescription>
            </div>
            <Link href="/admin/users">
              <Button variant="outline" size="sm">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>

          {isLoading ? (
            <TableSkeleton rows={5} />
          ) : recentUsers.length === 0 ? (
            <CardContent>
              <EmptyState
                title="No users found"
                description="No user records were returned by the backend."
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
                    <th className="px-6 py-3 text-right">Action</th>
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
                            Details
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
      </div>

      <CreateUserModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={loadDashboardData}
      />
    </DashboardLayout>
  );
}
