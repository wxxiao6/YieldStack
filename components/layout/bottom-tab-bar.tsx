"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Gauge, Home, WalletCards } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "首页", icon: Home },
  { href: "/assets", label: "资产", icon: WalletCards },
  { href: "/qdii-quota", label: "额度", icon: Gauge },
  { href: "/stats", label: "统计", icon: BarChart3 },
];

export function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[430px] border-t border-slate-100 bg-white/96 px-6 pb-4 pt-2 shadow-[0_-8px_24px_rgba(15,34,48,0.06)] backdrop-blur md:bottom-6 md:rounded-b-[34px]">
      <div className="grid grid-cols-4">
        {tabs.map((tab) => {
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-1 text-[11px] font-medium text-slate-400",
                active && "font-bold text-emerald-700",
              )}
            >
              <Icon className="h-5 w-5" fill={active ? "currentColor" : "none"} />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
