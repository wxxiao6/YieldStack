import { Card, Pill } from "@/components/ui/cards";
import { DonutChart } from "@/components/charts/donut-chart";
import { PageHeader, PhonePage } from "@/components/ui/phone-page";
import { calculateAssets, summarizeAssets } from "@/domain/calculations/assets";
import { formatMoney, formatPercent } from "@/lib/format/money";
import { requireUser } from "@/server/auth/user";
import { listAssets } from "@/server/db/assets";

export default async function StatsPage() {
  const user = await requireUser();
  const assets = calculateAssets(await listAssets(user.id));
  const summary = summarizeAssets(assets);
  const platformTotals = getPlatformTotals(assets);
  const maxPlatformValue = Math.max(...platformTotals.map((item) => item.value), 1);
  const profitRanking = [...assets].sort((a, b) => b.profit - a.profit).slice(0, 5);
  const maturityBuckets = [
    { label: "7天内", count: assets.filter((asset) => asset.type === "deposit" && (asset.daysToMaturity ?? 9999) <= 7).length },
    { label: "30天内", count: assets.filter((asset) => asset.type === "deposit" && (asset.daysToMaturity ?? 9999) <= 30).length },
    { label: "90天内", count: assets.filter((asset) => asset.type === "deposit" && (asset.daysToMaturity ?? 9999) <= 90).length },
  ];

  return (
    <PhonePage>
      <PageHeader title="统计" subtitle="资产分布、平台分布与收益排行" />
      <div className="mb-5 flex gap-2">
        <Pill active>本月</Pill>
        <Pill>近3月</Pill>
        <Pill>今年</Pill>
        <Pill>全部</Pill>
      </div>

      <Card className="p-5">
        <h2 className="mb-5 text-base font-black text-slate-950">资产分布</h2>
        <DonutChart fund={summary.fundValue} deposit={summary.depositValue} gold={summary.goldValue} />
      </Card>

      <Card className="mt-5 p-5">
        <h2 className="mb-4 text-base font-black text-slate-950">平台分布</h2>
        <div className="space-y-4">
          {platformTotals.map((item) => (
            <div key={item.name} className="grid grid-cols-[72px_1fr_86px] items-center gap-3 text-xs">
              <span className="truncate font-bold text-slate-600">{item.name}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <span
                  className="block h-full rounded-full bg-emerald-600"
                  style={{ width: `${Math.max((item.value / maxPlatformValue) * 100, 4)}%` }}
                />
              </span>
              <span className="text-right font-bold text-slate-900">{formatMoney(item.value).replace("¥", "")}</span>
            </div>
          ))}
          {platformTotals.length === 0 ? <p className="text-sm text-slate-500">暂无平台数据。</p> : null}
        </div>
      </Card>

      <Card className="mt-5 p-5">
        <h2 className="mb-4 text-base font-black text-slate-950">收益排行</h2>
        <div className="space-y-4">
          {profitRanking.map((asset, index) => (
            <div key={asset.id} className="flex items-center justify-between gap-4 text-sm">
              <div className="min-w-0">
                <div className="font-black text-slate-950">
                  {index + 1}. {asset.name}
                </div>
                <div className="mt-1 text-xs text-slate-500">{asset.platformName}</div>
              </div>
              <div className="text-right font-bold text-red-600">
                {formatMoney(asset.profit)}
                <div className="mt-1 text-xs">{formatPercent(asset.profitRate)}</div>
              </div>
            </div>
          ))}
          {profitRanking.length === 0 ? <p className="text-sm text-slate-500">暂无收益数据。</p> : null}
        </div>
      </Card>

      <Card className="mt-5 p-5">
        <h2 className="mb-4 text-base font-black text-slate-950">存款到期分布</h2>
        <div className="grid grid-cols-3 gap-3">
          {maturityBuckets.map((bucket) => (
            <div key={bucket.label} className="rounded-xl bg-slate-50 p-3 text-center">
              <div className="text-xl font-black text-slate-950">{bucket.count}</div>
              <div className="mt-1 text-xs text-slate-500">{bucket.label}</div>
            </div>
          ))}
        </div>
      </Card>
    </PhonePage>
  );
}

function getPlatformTotals(assets: ReturnType<typeof calculateAssets>) {
  const totals = new Map<string, number>();
  for (const asset of assets) {
    totals.set(asset.platformName, (totals.get(asset.platformName) ?? 0) + asset.currentValue);
  }
  return Array.from(totals.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}
