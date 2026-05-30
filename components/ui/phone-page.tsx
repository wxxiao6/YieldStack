import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PhonePage({
  children,
  withTabBar = true,
}: {
  children: ReactNode;
  withTabBar?: boolean;
}) {
  return (
    <main className={cn("phone-shell relative flex flex-col", withTabBar && "pb-20")}>
      <div className="flex-1 px-6 pb-6 pt-7">{children}</div>
    </main>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-950">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  );
}
