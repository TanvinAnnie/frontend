"use client";

import Link from "next/link";
import { FileEdit, KeyRound, UserCircle, ArrowRight } from "lucide-react";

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
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";

export default function EditorDashboardPage() {
  const { user } = useAuth();
  const { permissions } = usePermission();

  return (
    <DashboardLayout title="Editor Dashboard" allowedRoles={["editor"]}>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>Welcome, {user?.name}</CardTitle>
                <CardDescription>
                  Editor workspace for managing application content.
                </CardDescription>
              </div>
              <Badge variant="indigo">editor</Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href="/profile">
              <Button variant="outline" size="sm">
                <UserCircle className="h-4 w-4" />
                View Profile
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Content Management</CardTitle>
              <CardDescription>
                Manage articles, pages, and application content.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EmptyState
                icon={<FileEdit className="h-6 w-6" />}
                title="Content API Unavailable"
                description="Your role grants content:create, content:read, content:update, and content:delete, but no /api/content endpoints exist on the backend yet."
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-indigo-600" />
                Granted Permissions
              </CardTitle>
              <CardDescription>
                Permissions assigned to the Editor role.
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
    </DashboardLayout>
  );
}
