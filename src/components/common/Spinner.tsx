import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

interface SpinnerProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
}

const sizeMap = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
};

export function Spinner({
  className,
  size = "md",
  label,
}: SpinnerProps) {
  return (
    <div
      className={cn("inline-flex items-center gap-2 text-slate-500", className)}
      role="status"
      aria-live="polite"
    >
      <Loader2 className={cn("animate-spin text-indigo-600", sizeMap[size])} />
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );
}
