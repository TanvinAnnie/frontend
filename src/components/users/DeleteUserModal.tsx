"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { Alert } from "@/components/common/Alert";
import { userService } from "@/services/user.service";
import { parseApiError } from "@/lib/api";
import type { PopulatedUser } from "@/types/rbac";

interface DeleteUserModalProps {
  user: PopulatedUser | null;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteUserModal({
  user,
  onClose,
  onDeleted,
}: DeleteUserModalProps) {
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const handleClose = () => {
    setServerError(null);
    setIsDeleting(false);
    onClose();
  };

  const handleConfirm = async () => {
    if (!user) return;
    setIsDeleting(true);
    setServerError(null);

    try {
      await userService.deleteUser(user._id);
      onDeleted();
      onClose();
    } catch (error) {
      const parsed = parseApiError(error);
      setServerError(parsed.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(user)}
      onClose={handleClose}
      title="Delete User"
      description="This action permanently removes the user and revokes all active sessions."
    >
      <div className="space-y-4">
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <p className="text-sm text-slate-600">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-slate-900">{user?.name}</span> (
          <span className="text-slate-700">{user?.email}</span>)?
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleConfirm}
            isLoading={isDeleting}
          >
            <Trash2 className="h-4 w-4" />
            Delete User
          </Button>
        </div>
      </div>
    </Modal>
  );
}
