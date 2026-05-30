import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-slate-100 bg-white shadow-[0_10px_28px_rgba(15,34,48,0.08)]",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function Pill({
  children,
  active,
  className,
}: {
  children: ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-8 items-center justify-center rounded-full px-4 text-xs font-bold",
        "shrink-0 whitespace-nowrap",
        active ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-600",
        className,
      )}
    >
      {children}
    </span>
  );
}
