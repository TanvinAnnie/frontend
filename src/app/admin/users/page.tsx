"use client";

import * as React from "react";
import Link from "next/link";
import {
  Search,
  UserPlus,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Users as UsersIcon,
} from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Alert } from "@/components/common/Alert";
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/Skeleton";
import { CreateUserModal } from "@/components/users/CreateUserModal";
import { EditUserModal } from "@/components/users/EditUserModal";
import { DeleteUserModal } from "@/components/users/DeleteUserModal";
import { userService } from "@/services/user.service";
import { parseApiError } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import type { PaginationMeta, PopulatedUser } from "@/types/rbac";

export default function UsersListPage() {
  const { user: currentUser } = useAuth();
  const { can } = usePermission();

  const [users, setUsers] = React.useState<PopulatedUser[]>([]);
  const [pagination, setPagination] = React.useState<PaginationMeta>({
    currentPage: 1,
    limit: 10,
    totalUsers: 0,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [page, setPage] = React.useState(1);

  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<PopulatedUser | null>(null);
  const [deletingUser, setDeletingUser] = React.useState<PopulatedUser | null>(null);

  const [reloadKey, setReloadKey] = React.useState(0);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchUsers = React.useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  React.useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const response = await userService.getAllUsers({
          page,
          limit: 10,
          search: debouncedSearch || undefined,
        });
        if (!cancelled) {
          setUsers(response.data.users);
          setPagination(response.data.pagination);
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
  }, [page, debouncedSearch, reloadKey]);

  const canCreate = can("users:create");
  const canUpdate = can("users:update");
  const canDelete = can("users:delete");

  return (
    <DashboardLayout
      title="User Management"
      requiredPermissions={["users:read"]}
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or email..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {canCreate && (
            <Button onClick={() => setIsCreateOpen(true)}>
              <UserPlus className="h-4 w-4" />
              Create User
            </Button>
          )}
        </div>

        {error && (
          <Alert variant="error" title="Error loading users">
            {error}
          </Alert>
        )}

        <Card className="overflow-hidden">
          {isLoading ? (
            <TableSkeleton rows={6} />
          ) : users.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<UsersIcon className="h-6 w-6" />}
                title="No users found"
                description={
                  debouncedSearch
                    ? `No users matched "${debouncedSearch}". Try a different search query.`
                    : "No users exist in the system yet."
                }
                action={
                  debouncedSearch ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSearchInput("")}
                    >
                      Clear Search
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3.5">User</th>
                      <th className="px-6 py-3.5">Role</th>
                      <th className="px-6 py-3.5">Status</th>
                      <th className="px-6 py-3.5">Created</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => {
                      const isSelf = currentUser?.id === u._id;
                      const isAdminUser = u.role?.name === "admin";
                      const deleteDisabled = isSelf || isAdminUser;

                      return (
                        <tr key={u._id} className="hover:bg-slate-50/60">
                          <td className="px-6 py-4">
                            <p className="font-medium text-slate-900">
                              {u.name}
                              {isSelf && (
                                <span className="ml-2 text-xs text-indigo-600">
                                  (You)
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </td>
                          <td className="px-6 py-4">
                            <Badge variant="indigo">
                              {u.role?.name ?? "unknown"}
                            </Badge>
                          </td>
                          <td className="px-6 py-4">
                            <Badge variant={u.isActive ? "success" : "danger"}>
                              {u.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-500">
                            {u.createdAt
                              ? new Date(u.createdAt).toLocaleDateString()
                              : "—"}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <Link href={`/admin/users/${u._id}`}>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  title="View Details"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </Link>

                              {canUpdate && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  title="Edit User"
                                  onClick={() => setEditingUser(u)}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                              )}

                              {canDelete && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={deleteDisabled}
                                  title={
                                    isSelf
                                      ? "You cannot delete your own account"
                                      : isAdminUser
                                      ? "System administrator cannot be deleted"
                                      : "Delete User"
                                  }
                                  onClick={() => setDeletingUser(u)}
                                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 disabled:text-slate-300"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-200 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Showing page{" "}
                  <span className="font-semibold text-slate-700">
                    {pagination.currentPage}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-700">
                    {Math.max(1, pagination.totalPages)}
                  </span>{" "}
                  ({pagination.totalUsers} total users)
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </Card>
      </div>

      <CreateUserModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={fetchUsers}
      />

      <EditUserModal
        user={editingUser}
        currentUserId={currentUser?.id}
        onClose={() => setEditingUser(null)}
        onUpdated={fetchUsers}
      />

      <DeleteUserModal
        user={deletingUser}
        onClose={() => setDeletingUser(null)}
        onDeleted={fetchUsers}
      />
    </DashboardLayout>
  );
}
