import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BadgeDollarSign, Clock3 } from "lucide-react";
import { Card, Pill } from "@/components/ui/cards";
import { PhonePage } from "@/components/ui/phone-page";
import type { DynamicLedgerAsset, DynamicLedgerThemeSummary, DynamicThemeKey } from "@/domain/assets/types";
import { summarizeDynamicLedger } from "@/domain/calculations/assets";
import { formatShortDateTime } from "@/lib/format/date";
import { formatMoney, formatPercent } from "@/lib/format/money";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth/user";
import { listAssetPriceUpdates, listAssets } from "@/server/db/assets";

const themeKeys: DynamicThemeKey[] = ["nasdaq100", "gold", "fund_other"];

export default async function ThemeDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ themeKey: string }>;
  searchParams: Promise<{ platform?: string }>;
}) {
  const [{ themeKey }, query] = await Promise.all([params, searchParams]);
  if (!themeKeys.includes(themeKey as DynamicThemeKey)) {
    notFound();
  }

  const user = await requireUser();
  const [assets, priceUpdates] = await Promise.all([listAssets(user.id), listAssetPriceUpdates(user.id)]);
  const ledger = summarizeDynamicLedger(assets, priceUpdates);
  const theme = ledger.themeSummaries.find((item) => item.key === themeKey);
  if (!theme) notFound();

  const platforms = Array.from(new Set(theme.assets.map((asset) => asset.platformName)));
  const selectedPlatform = query.platform;
  const visibleAssets = selectedPlatform
    ? theme.assets.filter((asset) => asset.platformName === selectedPlatform)
    : theme.assets;

  return (
    <PhonePage>
      <header className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950">{theme.label}</h1>
          <p className="mt-1 text-xs font-bold text-slate-500">
            {theme.assetCount}笔资产 · {platforms.length}个平台
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-black text-emerald-700 shadow-[0_8px_20px_rgba(15,34,48,0.08)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回
        </Link>
      </header>

      <Card className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-black text-slate-500">主题今日盈亏</div>
            <div className={cn("mt-3 text-[32px] font-black leading-none", nullableMoneyTone(theme.dailyProfit))}>
              {formatNullableMoney(theme.dailyProfit)}
            </div>
            <div className="mt-2 text-xs font-bold text-slate-500">
              市值 {formatMoney(theme.totalValue)} · 累计收益 {formatMoney(theme.totalProfit)}
            </div>
          </div>
          <div className="space-y-2 text-right">
            <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-black", updatePillClass(theme))}>
              更新 {theme.updatedTodayCount}/{theme.assetCount}
            </span>
            <div className="rounded-full bg-sky-50 px-3 py-1 text-xs font-black text-sky-700">
              {theme.assetCount}笔资产
            </div>
          </div>
        </div>
      </Card>

      <div className="hide-scrollbar -mx-6 mt-5 flex flex-nowrap gap-3 overflow-x-auto px-6 pb-2">
        <Link href={`/assets/themes/${theme.key}`} className="shrink-0">
          <Pill active={!selectedPlatform}>全部</Pill>
        </Link>
        {platforms.map((platform) => (
          <Link
            key={platform}
            href={`/assets/themes/${theme.key}?platform=${encodeURIComponent(platform)}`}
            className="shrink-0"
          >
            <Pill active={selectedPlatform === platform}>{platform}</Pill>
          </Link>
        ))}
      </div>

      <section className="mt-3 space-y-3">
        {visibleAssets.length ? (
          visibleAssets.map((asset) => <ThemeAssetCard key={asset.id} asset={asset} />)
        ) : (
          <Card className="p-5 text-sm font-bold text-slate-500">这个主题下暂无资产。</Card>
        )}
      </section>

      {theme.key === "nasdaq100" ? (
        <Link
          href="/qdii-quota"
          className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_10px_28px_rgba(15,34,48,0.08)]"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-black text-slate-950">
              <BadgeDollarSign className="h-4 w-4 text-emerald-700" />
              额度监控
            </div>
            <div className="mt-1 truncate text-xs font-bold text-slate-500">
              {theme.assets.filter((asset) => asset.type === "fund").length}只基金 · 按平台记录额度
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
        </Link>
      ) : null}
    </PhonePage>
  );
}

function ThemeAssetCard({ asset }: { asset: DynamicLedgerAsset }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-3">
          <span className={cn("mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-black", assetIconClass(asset))}>
            {asset.type === "gold" ? "金" : "基"}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-black text-slate-950">{asset.name}</h2>
            <div className="mt-1 truncate text-xs font-bold text-slate-500">
              {asset.platformName}
              {asset.type === "fund" ? ` · ${asset.fundCode ?? "未记录代码"}` : ""}
            </div>
            <div className="mt-1 text-xs font-bold text-slate-400">{positionText(asset)}</div>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className={cn("text-base font-black", nullableMoneyTone(asset.dailyProfit))}>
            {formatNullableMoney(asset.dailyProfit)}
          </div>
          <div className="mt-1 text-xs font-bold text-slate-500">{formatNullablePercent(asset.dailyProfitRate)}</div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-slate-500">
        <span>{priceText(asset)}</span>
        <span className="inline-flex items-center gap-1">
          <Clock3 className="h-3.5 w-3.5" />
          {asset.updatedToday ? "今日已更新" : `上次 ${formatShortDateTime(asset.priceInfoUpdatedAt ?? asset.updatedAt)}`}
        </span>
      </div>
    </Card>
  );
}

function positionText(asset: DynamicLedgerAsset) {
  if (asset.type === "fund") {
    return `份额 ${asset.shares.toLocaleString("zh-CN", { maximumFractionDigits: 2 })} · 市值 ${formatMoney(asset.currentValue, { compact: true })}`;
  }
  if (asset.type === "gold") {
    return `${asset.grams.toLocaleString("zh-CN", { maximumFractionDigits: 2 })}克 · 市值 ${formatMoney(asset.currentValue, { compact: true })}`;
  }
  return `市值 ${formatMoney(asset.currentValue, { compact: true })}`;
}

function priceText(asset: DynamicLedgerAsset) {
  if (asset.type === "fund") {
    return `净值 ${asset.currentPriceValue.toFixed(4)} · ${asset.currentPriceDate}`;
  }
  return `金价 ${asset.currentPriceValue.toFixed(2)} · ${asset.currentPriceDate}`;
}

function assetIconClass(asset: DynamicLedgerAsset) {
  if (asset.type === "gold") return "bg-amber-50 text-amber-700";
  if (asset.themeKey === "nasdaq100") return "bg-sky-50 text-sky-700";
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

function formatNullablePercent(value: number | null) {
  return value === null ? "--" : formatPercent(value);
}

function nullableMoneyTone(value: number | null) {
  if (value === null) return "text-slate-400";
  return value >= 0 ? "text-red-600" : "text-emerald-700";
}
