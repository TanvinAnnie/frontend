"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, RefreshCw, ShieldCheck } from "lucide-react";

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
import { Input } from "@/components/forms/Input";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { userService } from "@/services/user.service";
import { parseApiError } from "@/lib/api";

const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Invalid email address")
    .transform((value) => value.toLowerCase()),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { permissions, can } = usePermission();

  const [isSyncing, setIsSyncing] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  const canUpdateViaUsersApi = can("users:update");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    values: {
      name: user?.name ?? "",
      email: user?.email ?? "",
    },
  });

  const handleSync = async () => {
    setIsSyncing(true);
    setFeedback(null);
    const updated = await refreshUser();
    setIsSyncing(false);
    if (updated) {
      setFeedback({
        variant: "success",
        message: "Profile synced from GET /api/auth/me.",
      });
    } else {
      setFeedback({
        variant: "error",
        message: "Failed to sync profile.",
      });
    }
  };

  const onSubmit = async (values: ProfileFormValues) => {
    if (!user || !canUpdateViaUsersApi) return;
    setFeedback(null);

    try {
      await userService.updateUser(user.id, values);
      await refreshUser();
      setFeedback({
        variant: "success",
        message: "Profile updated successfully.",
      });
    } catch (error) {
      const parsed = parseApiError(error);
      setFeedback({ variant: "error", message: parsed.message });

      for (const fieldError of parsed.fieldErrors) {
        if (fieldError.field === "name" || fieldError.field === "email") {
          setError(fieldError.field, { message: fieldError.message });
        }
      }
    }
  };

  return (
    <DashboardLayout title="Profile" requiredPermissions={["profile:read"]}>
      <div className="space-y-6">
        {feedback && (
          <Alert variant={feedback.variant}>{feedback.message}</Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>
                  Account details retrieved from <code>GET /api/auth/me</code>.
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSync}
                isLoading={isSyncing}
              >
                <RefreshCw className="h-4 w-4" />
                Sync
              </Button>
            </CardHeader>

            <CardContent className="space-y-5">
              {canUpdateViaUsersApi ? (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-4"
                  noValidate
                >
                  <Input
                    label="Full name"
                    error={errors.name?.message}
                    {...register("name")}
                  />

                  <Input
                    label="Email address"
                    type="email"
                    error={errors.email?.message}
                    {...register("email")}
                  />

                  <div className="flex justify-end">
                    <Button type="submit" isLoading={isSubmitting}>
                      <Save className="h-4 w-4" />
                      Save Profile
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
                      <p className="text-xs font-medium text-slate-500">
                        Full Name
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {user?.name}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
                      <p className="text-xs font-medium text-slate-500">
                        Email Address
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <Alert variant="info">
                    Profile editing requires a dedicated{" "}
                    <code>PATCH /api/auth/me</code> backend endpoint (only
                    roles with <code>users:update</code> can update via{" "}
                    <code>PATCH /api/users/:id</code>).
                  </Alert>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                Role &amp; Access
              </CardTitle>
              <CardDescription>
                Current account status and permissions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Role</span>
                <Badge variant="indigo">{user?.role}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Status</span>
                <Badge variant={user?.isActive ? "success" : "danger"}>
                  {user?.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Permissions ({permissions.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {permissions.map((perm) => (
                    <Badge key={perm} variant="neutral">
                      {perm}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
