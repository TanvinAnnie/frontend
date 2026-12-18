"use client";

import { Check, Minus, KeyRound } from "lucide-react";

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
import {
  PERMISSION_DEFINITIONS,
  ROLE_DEFINITIONS,
  hasPermission,
} from "@/lib/rbac";

const RESOURCES = ["users", "roles", "content", "reports", "profile"] as const;

export default function PermissionOverviewPage() {
  return (
    <DashboardLayout
      title="Permission Overview"
      requiredPermissions={["roles:read"]}
    >
      <div className="space-y-6">
        <Alert variant="info" title="System Permission Reference">
          The backend defines these 16 granular permissions in{" "}
          <code>permissions.ts</code>. No dynamic permission-management API
          endpoints exist on the backend yet.
        </Alert>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RESOURCES.map((resource) => {
            const items = PERMISSION_DEFINITIONS.filter(
              (p) => p.resource === resource
            );
            return (
              <Card key={resource}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="capitalize flex items-center gap-2">
                      <KeyRound className="h-4 w-4 text-indigo-600" />
                      {resource}
                    </CardTitle>
                    <Badge variant="neutral">{items.length}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {items.map((perm) => (
                    <div
                      key={perm.name}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                    >
                      <span className="font-mono font-medium text-slate-800">
                        {perm.name}
                      </span>
                      <span className="text-slate-500">{perm.description}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Role-Permission Matrix</CardTitle>
            <CardDescription>
              Mapping of all 16 permissions across the 4 system roles.
            </CardDescription>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-y border-slate-200 bg-slate-50/80 text-xs font-medium uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Permission</th>
                  <th className="px-6 py-3">Description</th>
                  {ROLE_DEFINITIONS.map((role) => (
                    <th key={role.name} className="px-4 py-3 text-center">
                      {role.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PERMISSION_DEFINITIONS.map((perm) => (
                  <tr key={perm.name} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3 font-mono text-xs font-medium text-slate-900">
                      {perm.name}
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-500">
                      {perm.description}
                    </td>
                    {ROLE_DEFINITIONS.map((role) => {
                      const granted = hasPermission(role.name, perm.name);
                      return (
                        <td key={role.name} className="px-4 py-3 text-center">
                          {granted ? (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          ) : (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-300">
                              <Minus className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
