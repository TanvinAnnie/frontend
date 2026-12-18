"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";

import { AuthShell } from "@/components/forms/AuthShell";
import { Input } from "@/components/forms/Input";
import { Button } from "@/components/common/Button";
import { Alert } from "@/components/common/Alert";
import { GuestRoute } from "@/components/common/GuestRoute";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/lib/validations/auth";
import { parseApiError } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerAccount } = useAuth();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);

    try {
      await registerAccount({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      router.push("/login?registered=true");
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
    <GuestRoute>
      <AuthShell
        title="Create an account"
        subtitle="Register for a standard user account"
        footerText="Already have an account?"
        footerLinkLabel="Sign in"
        footerLinkHref="/login"
      >
        <div className="space-y-4">
          {serverError && <Alert variant="error">{serverError}</Alert>}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            <Input
              label="Full name"
              type="text"
              placeholder="Jane Doe"
              autoComplete="name"
              error={errors.name?.message}
              {...register("name")}
            />

            <Input
              label="Email address"
              type="email"
              placeholder="name@company.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              helperText="Must be 8–72 characters."
              error={errors.password?.message}
              {...register("password")}
            />

            <Input
              label="Confirm password"
              type="password"
              placeholder="Re-enter your password"
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              <UserPlus className="h-4 w-4" />
              Create Account
            </Button>
          </form>
        </div>
      </AuthShell>
    </GuestRoute>
  );
}
