import { Eye } from "lucide-react";
import type { DashboardSummary } from "@/domain/assets/types";
import { formatMoney, formatPercent } from "@/lib/format/money";

export function SummaryCard({ summary }: { summary: DashboardSummary }) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-500 p-5 text-white shadow-[0_14px_30px_rgba(4,124,67,0.22)]">
      <div className="flex items-center gap-2 text-xs text-emerald-100">
        总资产（元）
        <Eye className="h-4 w-4" />
      </div>
      <div className="mt-3 text-[34px] font-black leading-none tracking-tight">
        {formatMoney(summary.totalValue).replace("¥", "")}
      </div>
      <div className="mt-4 flex items-center gap-4 text-sm">
        <span>累计收益 {formatMoney(summary.totalProfit)}</span>
        <span>{formatPercent(summary.totalProfitRate)}</span>
      </div>
      <svg
        className="absolute bottom-4 right-4 opacity-70"
        width="128"
        height="72"
        viewBox="0 0 128 72"
        fill="none"
      >
        <path
          d="M2 62C18 32 28 54 42 28C56 2 64 48 82 20C94 2 106 18 126 8"
          stroke="#B7F2C8"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </section>
  );
}
