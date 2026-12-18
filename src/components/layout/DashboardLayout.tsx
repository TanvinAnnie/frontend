"use client";

import * as React from "react";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import type { PermissionName, RoleName } from "@/types/rbac";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  allowedRoles?: RoleName[];
  requiredPermissions?: PermissionName[];
}

export function DashboardLayout({
  children,
  title,
  allowedRoles,
  requiredPermissions,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <ProtectedRoute
      allowedRoles={allowedRoles}
      requiredPermissions={requiredPermissions}
    >
      <div className="min-h-screen bg-slate-50">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="lg:pl-64 flex min-h-screen flex-col">
          <Navbar
            title={title}
            onMenuClick={() => setSidebarOpen(true)}
          />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">{children}</div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
