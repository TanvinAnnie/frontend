"use client";

import Link from "next/link";
import { Shield, KeyRound, ArrowRight } from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Alert } from "@/components/common/Alert";
import { Button } from "@/components/common/Button";
import { ROLE_DEFINITIONS } from "@/lib/rbac";

export default function RoleOverviewPage() {
  return (
    <DashboardLayout
      title="Role Overview"
      requiredPermissions={["roles:read"]}
    >
      <div className="space-y-6">
        <Alert variant="info" title="Read-Only System Role Definitions">
          The backend seeds these 4 system roles in MongoDB but does not expose
          role-listing or role-editing API endpoints yet. Displayed data reflects
          the verified backend seed configuration.
        </Alert>

        <div className="grid gap-6 md:grid-cols-2">
          {ROLE_DEFINITIONS.map((role) => (
            <Card key={role.name}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <Shield className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="capitalize">{role.name}</CardTitle>
                      <CardDescription>{role.description}</CardDescription>
                    </div>
                  </div>
                  {role.isSystemRole && (
                    <Badge variant="indigo">System Role</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium uppercase tracking-wider">
                    Assigned Permissions
                  </span>
                  <span className="font-semibold text-slate-700">
                    {role.permissions.length} total
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {role.permissions.map((permission) => (
                    <Badge key={permission} variant="neutral">
                      {permission}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-end">
          <Link href="/admin/permissions">
            <Button variant="outline">
              <KeyRound className="h-4 w-4" />
              View Permission Matrix
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
