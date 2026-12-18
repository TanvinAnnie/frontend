"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2, Mail, Shield, Calendar } from "lucide-react";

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
import { Spinner } from "@/components/common/Spinner";
import { EditUserModal } from "@/components/users/EditUserModal";
import { DeleteUserModal } from "@/components/users/DeleteUserModal";
import { userService } from "@/services/user.service";
import { parseApiError } from "@/lib/api";
import { getPermissionsForRole } from "@/lib/rbac";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import type { PopulatedUser } from "@/types/rbac";

function UserDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const { can } = usePermission();

  const [user, setUser] = React.useState<PopulatedUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [isEditOpen, setIsEditOpen] = React.useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);

  const [reloadKey, setReloadKey] = React.useState(0);
  const userId = params?.id;

  const fetchUser = React.useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  React.useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    const run = async () => {
      try {
        const response = await userService.getSingleUser(userId);
        if (!cancelled) {
          setUser(response.data.user);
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
  }, [userId, reloadKey]);

  const isSelf = Boolean(user && currentUser?.id === user._id);
  const isAdminUser = user?.role?.name === "admin";
  const rolePermissions = getPermissionsForRole(user?.role?.name);

  return (
    <DashboardLayout
      title="User Details"
      requiredPermissions={["users:read"]}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/admin/users">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back to Users
            </Button>
          </Link>

          {user && (
            <div className="flex items-center gap-2">
              {can("users:update") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditOpen(true)}
                >
                  <Pencil className="h-4 w-4" />
                  Edit User
                </Button>
              )}

              {can("users:delete") && (
                <Button
                  variant="danger"
                  size="sm"
                  disabled={isSelf || isAdminUser}
                  onClick={() => setIsDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" label="Loading user details..." />
          </div>
        ) : error ? (
          <Alert variant="error" title="Unable to load user">
            {error}
          </Alert>
        ) : user ? (
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle>{user.name}</CardTitle>
                    <CardDescription>User ID: {user._id}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="indigo">
                      {user.role?.name ?? "unknown"}
                    </Badge>
                    <Badge variant={user.isActive ? "success" : "danger"}>
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Mail className="h-3.5 w-3.5" />
                      Email Address
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {user.email}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Shield className="h-3.5 w-3.5" />
                      Assigned Role
                    </div>
                    <p className="mt-1 text-sm font-medium capitalize text-slate-900">
                      {user.role?.name ?? "unknown"}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      Created At
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleString()
                        : "—"}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      Last Updated
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {user.updatedAt
                        ? new Date(user.updatedAt).toLocaleString()
                        : "—"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Role Permissions</CardTitle>
                <CardDescription>
                  Permissions granted to the {user.role?.name} role.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {rolePermissions.map((permission) => (
                    <Badge key={permission} variant="neutral">
                      {permission}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}
      </div>

      <EditUserModal
        user={isEditOpen ? user : null}
        currentUserId={currentUser?.id}
        onClose={() => setIsEditOpen(false)}
        onUpdated={fetchUser}
      />

      <DeleteUserModal
        user={isDeleteOpen ? user : null}
        onClose={() => setIsDeleteOpen(false)}
        onDeleted={() => router.replace("/admin/users")}
      />
    </DashboardLayout>
  );
}

export default function UserDetailsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <Spinner size="lg" label="Loading user details..." />
        </div>
      }
    >
      <UserDetailsContent />
    </React.Suspense>
  );
}
