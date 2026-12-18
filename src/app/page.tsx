import Link from "next/link";
import { ShieldCheck, Lock, Users, Layers, LogIn, UserPlus } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { API_BASE_URL } from "@/lib/env";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-semibold text-slate-900">
                RBAC Console
              </span>
              <span className="ml-2 text-xs text-slate-500">v0.1.0</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                <LogIn className="h-4 w-4" />
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="primary" size="sm">
                <UserPlus className="h-4 w-4" />
                Register
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
        <div className="max-w-2xl">
          <Badge variant="neutral" className="mb-3">
            API Target: {API_BASE_URL}
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Authentication &amp; Role-Based Access Control
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Enterprise-ready frontend for JWT authentication and fine-grained
            role-based access control.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/login">
              <Button variant="primary" size="lg">
                <LogIn className="h-4 w-4" />
                Go to Login
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" size="lg">
                <UserPlus className="h-4 w-4" />
                Create Account
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Lock className="h-5 w-5" />
              </div>
              <CardTitle>Authentication Flow</CardTitle>
              <CardDescription>
                Login &amp; Registration integrated with backend Zod validation
                and JWT issuance.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="success">Phase 3 Ready</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Users className="h-5 w-5" />
              </div>
              <CardTitle>Role Dashboards</CardTitle>
              <CardDescription>
                Dedicated experiences for Admin, Manager, Editor, and User
                roles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="warning">Pending Phase 6–7</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Layers className="h-5 w-5" />
              </div>
              <CardTitle>Session &amp; Token Refresh</CardTitle>
              <CardDescription>
                AuthContext, silent token refresh, and protected routes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="warning">Pending Phase 4</Badge>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
