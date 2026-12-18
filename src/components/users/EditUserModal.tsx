"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";

import { Modal } from "@/components/common/Modal";
import { Input } from "@/components/forms/Input";
import { Button } from "@/components/common/Button";
import { Alert } from "@/components/common/Alert";
import {
  updateUserSchema,
  type UpdateUserFormValues,
} from "@/lib/validations/user";
import { userService } from "@/services/user.service";
import { parseApiError } from "@/lib/api";
import type { PopulatedUser } from "@/types/rbac";

interface EditUserModalProps {
  user: PopulatedUser | null;
  currentUserId?: string;
  onClose: () => void;
  onUpdated: () => void;
}

export function EditUserModal({
  user,
  currentUserId,
  onClose,
  onUpdated,
}: EditUserModalProps) {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const isSelf = Boolean(user && currentUserId && user._id === currentUserId);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdateUserFormValues>({
    resolver: zodResolver(updateUserSchema),
    values: user
      ? {
          name: user.name,
          email: user.email,
          isActive: user.isActive,
        }
      : {
          name: "",
          email: "",
          isActive: true,
        },
  });

  const handleClose = () => {
    setServerError(null);
    onClose();
  };

  const onSubmit = async (values: UpdateUserFormValues) => {
    if (!user) return;
    setServerError(null);

    try {
      await userService.updateUser(user._id, values);
      onUpdated();
      onClose();
    } catch (error) {
      const parsed = parseApiError(error);
      setServerError(parsed.message);

      for (const fieldError of parsed.fieldErrors) {
        if (fieldError.field === "name" || fieldError.field === "email") {
          setError(fieldError.field, { message: fieldError.message });
        }
      }
    }
  };

  return (
    <Modal
      isOpen={Boolean(user)}
      onClose={handleClose}
      title="Edit User"
      description={user ? `Update profile and status for ${user.email}` : undefined}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && <Alert variant="error">{serverError}</Alert>}

        <Input
          label="Full name"
          placeholder="Jane Doe"
          error={errors.name?.message}
          {...register("name")}
        />

        <Input
          label="Email address"
          type="email"
          placeholder="jane@company.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <span className="block text-sm font-medium text-slate-900">
                Active Account
              </span>
              <span className="block text-xs text-slate-500">
                {isSelf
                  ? "You cannot deactivate your own account."
                  : "Inactive users cannot sign in or refresh tokens."}
              </span>
            </div>
            <input
              type="checkbox"
              disabled={isSelf}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50"
              {...register("isActive")}
            />
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
