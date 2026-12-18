"use client";

import Link from "next/link";
import { UserCircle, Settings, ShieldCheck, ArrowRight } from "lucide-react";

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
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";

export default function UserDashboardPage() {
  const { user } = useAuth();
  const { permissions } = usePermission();

  return (
    <DashboardLayout title="User Dashboard" allowedRoles={["user"]}>
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle>Account Overview</CardTitle>
                  <CardDescription>
                    Your current authenticated profile details.
                  </CardDescription>
                </div>
                {user && (
                  <Badge variant={user.isActive ? "success" : "danger"}>
                    {user.isActive ? "Active" : "Inactive"}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Name</span>
                  <span className="font-medium text-slate-900">
                    {user?.name}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Email</span>
                  <span className="font-medium text-slate-900">
                    {user?.email}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Role</span>
                  <Badge variant="indigo">{user?.role}</Badge>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href="/profile">
                  <Button variant="primary" size="sm">
                    <UserCircle className="h-4 w-4" />
                    Profile
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/settings">
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4" />
                    Settings
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                Your Permissions
              </CardTitle>
              <CardDescription>
                Standard user access permissions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {permissions.map((permission) => (
                  <Badge key={permission} variant="neutral">
                    {permission}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-slate-500">
                Administrative sections such as User Management and Role
                Overview are hidden because your role does not include{" "}
                <code>users:read</code> or <code>roles:read</code>.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
