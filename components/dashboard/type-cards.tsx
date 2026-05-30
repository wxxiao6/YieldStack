import { Landmark, PiggyBank, TrendingUp } from "lucide-react";
import type { DashboardSummary } from "@/domain/assets/types";
import { formatMoney } from "@/lib/format/money";

export function AssetTypeCards({ summary }: { summary: DashboardSummary }) {
  const items = [
    { label: "基金", value: summary.fundValue, icon: TrendingUp, color: "bg-emerald-600" },
    { label: "存款", value: summary.depositValue, icon: Landmark, color: "bg-blue-500" },
    { label: "黄金", value: summary.goldValue, icon: PiggyBank, color: "bg-amber-500" },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_8px_20px_rgba(15,34,48,0.06)]"
          >
            <div className="flex items-center gap-2">
              <span className={`grid h-6 w-6 place-items-center rounded-full ${item.color}`}>
                <Icon className="h-3.5 w-3.5 text-white" />
              </span>
              <span className="text-xs font-bold text-slate-700">{item.label}</span>
            </div>
            <div className="mt-3 text-base font-black text-slate-950">
              {formatMoney(item.value, { compact: true }).replace("¥", "")}
            </div>
          </div>
        );
      })}
    </div>
  );
}
