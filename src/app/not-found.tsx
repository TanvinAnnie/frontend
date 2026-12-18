import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/common/Card";
import { Button } from "@/components/common/Button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md text-center">
        <CardContent className="pt-8 pb-8 space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <FileQuestion className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              404 Not Found
            </p>
            <h1 className="text-xl font-bold text-slate-900">
              Page Not Found
            </h1>
            <p className="text-sm text-slate-500">
              The page you are looking for does not exist or has been moved.
            </p>
          </div>
          <div className="pt-2">
            <Link href="/">
              <Button variant="primary">
                <ArrowLeft className="h-4 w-4" />
                Return Home
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
