"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";

import { Modal } from "@/components/common/Modal";
import { Input } from "@/components/forms/Input";
import { Button } from "@/components/common/Button";
import { Alert } from "@/components/common/Alert";
import {
  createUserSchema,
  type CreateUserFormValues,
} from "@/lib/validations/user";
import { userService } from "@/services/user.service";
import { parseApiError } from "@/lib/api";

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateUserModal({
  isOpen,
  onClose,
  onCreated,
}: CreateUserModalProps) {
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const handleClose = () => {
    reset();
    setServerError(null);
    onClose();
  };

  const onSubmit = async (values: CreateUserFormValues) => {
    setServerError(null);

    try {
      await userService.createUser(values);
      reset();
      onCreated();
      onClose();
    } catch (error) {
      const parsed = parseApiError(error);
      setServerError(parsed.message);

      for (const fieldError of parsed.fieldErrors) {
        if (
          fieldError.field === "name" ||
          fieldError.field === "email" ||
          fieldError.field === "password"
        ) {
          setError(fieldError.field, { message: fieldError.message });
        }
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create New User"
      description="New accounts are assigned the standard user role by default."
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

        <Input
          label="Password"
          type="password"
          placeholder="Minimum 8 characters"
          helperText="Must be 8–72 characters."
          error={errors.password?.message}
          {...register("password")}
        />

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
            <UserPlus className="h-4 w-4" />
            Create User
          </Button>
        </div>
      </form>
    </Modal>
  );
}
