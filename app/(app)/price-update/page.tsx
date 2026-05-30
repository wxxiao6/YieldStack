import Link from "next/link";
import { ArrowLeft, Clock3, Save } from "lucide-react";
import { Card, Pill } from "@/components/ui/cards";
import { PhonePage } from "@/components/ui/phone-page";
import type { DynamicLedgerAsset, DynamicThemeKey } from "@/domain/assets/types";
import { summarizeDynamicLedger } from "@/domain/calculations/assets";
import { formatShortDateTime } from "@/lib/format/date";
import { formatMoney, formatPercent } from "@/lib/format/money";
import { cn } from "@/lib/utils";
import { updatePricesAction } from "@/server/actions/assets";
import { requireUser } from "@/server/auth/user";
import { listAssetPriceUpdates, listAssets } from "@/server/db/assets";

type PriceUpdateView = "pending" | "all" | DynamicThemeKey;

const viewTabs: Array<{ label: string; value: PriceUpdateView }> = [
  { label: "待更新", value: "pending" },
  { label: "纳指100", value: "nasdaq100" },
  { label: "黄金", value: "gold" },
  { label: "其他", value: "fund_other" },
  { label: "全部", value: "all" },
];

export default async function PriceUpdatePage({
  searchParams,
}: {
  searchParams: Promise<{ view?: PriceUpdateView }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const selectedView = viewTabs.some((tab) => tab.value === params.view) ? params.view ?? "pending" : "pending";
  const [assets, priceUpdates] = await Promise.all([listAssets(user.id), listAssetPriceUpdates(user.id)]);
  const ledger = summarizeDynamicLedger(assets, priceUpdates);
  const ledgerAssets = ledger.themeSummaries.flatMap((theme) => theme.assets);
  const visibleAssets = filterAssets(ledgerAssets, selectedView);

  return (
    <PhonePage>
      <header className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950">更新今日行情</h1>
          <p className="mt-1 text-xs font-bold text-slate-500">基金净值 / 黄金金价</p>
        </div>
        <Link
          href="/"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-black text-emerald-700 shadow-[0_8px_20px_rgba(15,34,48,0.08)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回
        </Link>
      </header>

      <form action={updatePricesAction}>
        <Card className="mb-5 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-black text-slate-950">今日更新进度</div>
              <div className="mt-3 text-[34px] font-black leading-none text-emerald-700">
                {ledger.updatedTodayCount} / {ledger.dynamicAssetCount}
              </div>
              <div className="mt-2 text-xs font-bold text-slate-500">
                {ledger.pendingUpdateCount}项待更新 · 当前列表 {visibleAssets.length}项
              </div>
            </div>
            {visibleAssets.length ? (
              <button className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-emerald-700 px-5 text-sm font-black text-white shadow-[0_10px_22px_rgba(4,124,67,0.18)]">
                <Save className="h-4 w-4" />
                保存全部
              </button>
            ) : null}
          </div>
        </Card>

        <div className="hide-scrollbar -mx-6 mb-5 flex flex-nowrap gap-3 overflow-x-auto px-6 pb-2">
          {viewTabs.map((tab) => (
            <Link
              key={tab.value}
              href={tab.value === "pending" ? "/price-update" : `/price-update?view=${tab.value}`}
              className="shrink-0"
            >
              <Pill active={selectedView === tab.value}>{tab.label}</Pill>
            </Link>
          ))}
        </div>

        <section className="space-y-3">
          {visibleAssets.length ? (
            visibleAssets.map((asset) => <PriceUpdateCard key={asset.id} asset={asset} />)
          ) : (
            <Card className="p-5 text-sm font-bold text-slate-500">
              当前筛选下暂无待更新行情。
            </Card>
          )}
        </section>
      </form>
    </PhonePage>
  );
}

function PriceUpdateCard({ asset }: { asset: DynamicLedgerAsset }) {
  return (
    <Card className="p-4">
      <input type="hidden" name="assetId" value={asset.id} />
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="truncate text-sm font-black text-slate-950">{asset.name}</div>
          <div className="mt-1 truncate text-xs font-bold text-slate-500">
            {asset.platformName}
            {asset.type === "fund" ? ` · ${asset.fundCode ?? "未记录代码"}` : ""}
            {" · "}
            {asset.themeLabel}
          </div>
          <div className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-slate-400">
            <Clock3 className="h-3.5 w-3.5" />
            {asset.updatedToday ? "今日已更新" : `上次 ${formatShortDateTime(asset.priceInfoUpdatedAt ?? asset.updatedAt)}`}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className={cn("text-sm font-black", moneyTone(asset.profit))}>{formatMoney(asset.profit, { compact: true })}</div>
          <div className="mt-1 text-xs font-bold text-slate-500">{formatPercent(asset.profitRate)}</div>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_120px_64px] gap-2">
        <label className="min-w-0">
          <span className="sr-only">{asset.type === "fund" ? "基金净值" : "黄金金价"}</span>
          <input
            name={`priceValue:${asset.id}`}
            type="number"
            step={asset.type === "fund" ? "0.000001" : "0.01"}
            defaultValue={asset.currentPriceValue}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-black text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white"
            aria-label={asset.type === "fund" ? `${asset.name}净值` : `${asset.name}金价`}
          />
        </label>
        <label className="min-w-0">
          <span className="sr-only">价格日期</span>
          <input
            name={`priceDate:${asset.id}`}
            type="text"
            inputMode="numeric"
            pattern="\d{4}-\d{2}-\d{2}"
            defaultValue={asset.currentPriceDate}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2 text-[11px] font-black text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white"
            aria-label={`${asset.name}价格日期`}
          />
        </label>
        <button className="h-10 rounded-xl bg-emerald-700 text-xs font-black text-white">保存</button>
      </div>
    </Card>
  );
}

function filterAssets(assets: DynamicLedgerAsset[], view: PriceUpdateView) {
  if (view === "pending") {
    return assets.filter((asset) => !asset.updatedToday);
  }
  if (view === "all") {
    return assets;
  }
  return assets.filter((asset) => asset.themeKey === view);
}

function moneyTone(value: number) {
  return value >= 0 ? "text-red-600" : "text-emerald-700";
}
