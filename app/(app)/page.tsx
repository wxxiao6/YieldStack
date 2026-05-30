import Link from "next/link";
import {
  ArrowRight,
  ChartNoAxesCombined,
  Landmark,
  RefreshCcw,
} from "lucide-react";
import { Card } from "@/components/ui/cards";
import { PhonePage } from "@/components/ui/phone-page";
import { summarizeAssets, summarizeDynamicLedger } from "@/domain/calculations/assets";
import type { DynamicLedgerThemeSummary } from "@/domain/assets/types";
import { formatMoney, formatPercent } from "@/lib/format/money";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth/user";
import { listAssetPriceUpdates, listAssets } from "@/server/db/assets";

export default async function DashboardPage() {
  const user = await requireUser();
  const [assets, priceUpdates] = await Promise.all([listAssets(user.id), listAssetPriceUpdates(user.id)]);
  const portfolio = summarizeAssets(assets);
  const ledger = summarizeDynamicLedger(assets, priceUpdates);
  const nearestMaturity = ledger.maturityReminders[0];

  return (
    <PhonePage>
      <header className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950">资产收益驾驶舱</h1>
          <p className="mt-1 text-xs font-bold text-slate-500">
            {user.nickname} · 今日行情 {ledger.updatedTodayCount}/{ledger.dynamicAssetCount}
          </p>
        </div>
        <Link
          href="/settings"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-sm font-black text-emerald-700"
          aria-label="账户设置"
        >
          {user.nickname.slice(0, 1)}
        </Link>
      </header>

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-500 p-5 text-white shadow-[0_14px_30px_rgba(4,124,67,0.22)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-emerald-100">总资产（元）</div>
            <div className="mt-3 text-[34px] font-black leading-none tracking-tight">
              {formatMoney(portfolio.totalValue).replace("¥", "")}
            </div>
          </div>
          <Link
            href="/price-update"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-4 text-xs font-black text-emerald-700 shadow-[0_8px_20px_rgba(15,34,48,0.12)]"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            更新行情
          </Link>
        </div>

        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <div className="text-sm font-black text-white">
              今日盈亏 <span className={cn("ml-1", nullableMoneyToneOnDark(ledger.totalDailyProfit))}>{formatNullableMoney(ledger.totalDailyProfit)}</span>
            </div>
            <div className="mt-2 text-xs font-bold text-emerald-100">
              行情更新 {ledger.updatedTodayCount}/{ledger.dynamicAssetCount} · {ledger.pendingUpdateCount} 项待更新
            </div>
          </div>
          <ChartNoAxesCombined className="h-10 w-10 text-emerald-100" />
        </div>

        <svg className="absolute bottom-8 right-5 h-16 w-32 text-emerald-100/80" viewBox="0 0 128 64" fill="none" aria-hidden="true">
          <path d="M8 52C22 48 28 34 42 36C57 38 59 19 76 21C92 23 94 8 112 5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </section>

      <section className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-black text-slate-950">行情资产</h2>
          <span className="text-xs font-bold text-slate-500">基金 / 黄金</span>
        </div>
        <div className="space-y-3">
          {ledger.themeSummaries.map((theme) => (
            <ThemeLedgerCard key={theme.key} theme={theme} />
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-black text-slate-950">稳息资产</h2>
        {nearestMaturity ? (
          <Card className="border-amber-100 bg-amber-50 p-4 shadow-[0_10px_28px_rgba(146,64,14,0.08)]">
            <div className="flex items-center gap-2 text-sm font-black text-slate-950">
              <Landmark className="h-4 w-4 text-amber-700" />
              {nearestMaturity.platformName} · {nearestMaturity.daysToMaturity}天后到期
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
              <Metric label="本金" value={formatMoney(nearestMaturity.cost, { compact: true })} />
              <Metric label="预期收益" value={formatMoney(nearestMaturity.maturityInterest ?? 0, { compact: true })} />
              <Metric label="到期本息" value={formatMoney(nearestMaturity.maturityValue ?? 0, { compact: true })} />
            </div>
          </Card>
        ) : (
          <Card className="p-4 text-sm font-bold text-slate-500">暂无 90 天内到期存款。</Card>
        )}
      </section>
    </PhonePage>
  );
}

function ThemeLedgerCard({ theme }: { theme: DynamicLedgerThemeSummary }) {
  return (
    <Link
      href={`/assets/themes/${theme.key}`}
      className="block rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_10px_28px_rgba(15,34,48,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(15,34,48,0.1)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-black", themeIconClass(theme.key))}>
            {themeShortName(theme.key)}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-base font-black text-slate-950">{theme.label}</h3>
            <p className="mt-1 truncate text-xs font-bold text-slate-500">{themeSubtitle(theme)}</p>
          </div>
        </div>
        <span className={cn("shrink-0 rounded-full px-3 py-1 text-[11px] font-black", updatePillClass(theme))}>
          更新 {theme.updatedTodayCount}/{theme.assetCount}
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className={cn("text-xl font-black leading-none", nullableMoneyTone(theme.dailyProfit))}>
          {formatNullableMoney(theme.dailyProfit)}
        </div>
        <div className="text-right text-xs font-bold text-slate-500">
          市值 {formatMoney(theme.totalValue, { compact: true })}
          <ArrowRight className="ml-1 inline h-3.5 w-3.5 align-[-2px]" />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
        <Metric label="资产数" value={`${theme.assetCount}笔`} />
        <Metric label="有对比价" value={`${theme.pricedAssetCount}/${theme.assetCount}`} />
        <Metric label="累计收益" value={formatMoney(theme.totalProfit, { compact: true })} valueClassName={moneyTone(theme.totalProfit)} />
      </div>
    </Link>
  );
}

function Metric({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="min-w-0 rounded-xl bg-slate-50 px-3 py-2">
      <div className="truncate text-[10px] font-bold text-slate-400">{label}</div>
      <div className={cn("mt-1 truncate text-xs font-black text-slate-900", valueClassName)}>{value}</div>
    </div>
  );
}

function themeSubtitle(theme: DynamicLedgerThemeSummary) {
  if (theme.key === "gold" && theme.assetCount === 0) {
    return "未持仓 · 添加黄金后计算盈亏";
  }
  if (theme.assetCount === 0) {
    return "暂无资产 · 添加后进入主题台账";
  }
  const platforms = new Set(theme.assets.map((asset) => asset.platformName)).size;
  return `${platforms}个平台 · ${theme.assetCount}笔资产 · ${formatPercent(theme.totalProfitRate)}`;
}

function themeShortName(key: DynamicLedgerThemeSummary["key"]) {
  if (key === "gold") return "金";
  if (key === "nasdaq100") return "纳";
  return "基";
}

function themeIconClass(key: DynamicLedgerThemeSummary["key"]) {
  if (key === "gold") return "bg-amber-50 text-amber-700";
  if (key === "nasdaq100") return "bg-sky-50 text-sky-700";
  return "bg-emerald-50 text-emerald-700";
}

function updatePillClass(theme: DynamicLedgerThemeSummary) {
  if (theme.assetCount === 0) return "bg-slate-100 text-slate-500";
  if (theme.pendingUpdateCount > 0) return "bg-amber-50 text-amber-700";
  return "bg-emerald-50 text-emerald-700";
}

function formatNullableMoney(value: number | null) {
  return value === null ? "--" : formatMoney(value);
}

function nullableMoneyTone(value: number | null) {
  if (value === null) return "text-slate-400";
  return moneyTone(value);
}

function nullableMoneyToneOnDark(value: number | null) {
  if (value === null) return "text-emerald-100";
  return value >= 0 ? "text-white" : "text-emerald-100";
}

function moneyTone(value: number) {
  return value >= 0 ? "text-red-600" : "text-emerald-700";
}
