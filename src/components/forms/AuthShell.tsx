import * as React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/common/Card";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footerText: string;
  footerLinkLabel: string;
  footerLinkHref: string;
}

export function AuthShell({
  title,
  subtitle,
  children,
  footerText,
  footerLinkLabel,
  footerLinkHref,
}: AuthShellProps) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs hover:bg-indigo-700 transition-colors"
          >
            <ShieldCheck className="h-6 w-6" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
        </div>

        <Card>
          <CardContent className="pt-6">{children}</CardContent>
        </Card>

        <p className="text-center text-sm text-slate-600">
          {footerText}{" "}
          <Link
            href={footerLinkHref}
            className="font-semibold text-indigo-600 hover:text-indigo-700"
          >
            {footerLinkLabel}
          </Link>
        </p>
      </div>
    </div>
  );
}
