"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";

import { AuthShell } from "@/components/forms/AuthShell";
import { Input } from "@/components/forms/Input";
import { Button } from "@/components/common/Button";
import { Alert } from "@/components/common/Alert";
import { GuestRoute } from "@/components/common/GuestRoute";
import { loginSchema, type LoginFormValues } from "@/lib/validations/auth";
import { parseApiError } from "@/lib/api";
import { getRoleDashboardPath } from "@/lib/rbac";
import { useAuth } from "@/hooks/useAuth";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get("registered") === "true";
  const { login } = useAuth();

  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);

    try {
      const loggedInUser = await login(values);
      router.replace(getRoleDashboardPath(loggedInUser.role));
    } catch (error) {
      const parsed = parseApiError(error);
      setServerError(parsed.message);

      for (const fieldError of parsed.fieldErrors) {
        if (fieldError.field === "email" || fieldError.field === "password") {
          setError(fieldError.field, { message: fieldError.message });
        }
      }
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your RBAC workspace"
      footerText="Don't have an account?"
      footerLinkLabel="Create an account"
      footerLinkHref="/register"
    >
      <div className="space-y-4">
        {justRegistered && (
          <Alert variant="success" title="Registration successful">
            Your account has been created. Please sign in with your credentials.
          </Alert>
        )}

        {serverError && <Alert variant="error">{serverError}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
            placeholder="Enter your password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            <LogIn className="h-4 w-4" />
            Sign In
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <GuestRoute>
      <React.Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
        <LoginFormContent />
      </React.Suspense>
    </GuestRoute>
  );
}
