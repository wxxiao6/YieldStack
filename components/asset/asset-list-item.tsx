import Link from "next/link";
import type { CalculatedAsset } from "@/domain/assets/types";
import { formatMoney, formatPercent } from "@/lib/format/money";
import { formatShortDateTime } from "@/lib/format/date";
import { AssetIcon } from "@/components/asset/asset-icon";
import { cn } from "@/lib/utils";

export function AssetListItem({ asset }: { asset: CalculatedAsset }) {
  const subtitle =
    asset.type === "deposit"
      ? `${asset.daysToMaturity ?? 0}天后到期`
      : `价格更新 ${formatShortDateTime(asset.priceInfoUpdatedAt ?? asset.updatedAt)}`;

  return (
    <Link
      href={`/assets/${asset.id}`}
      className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_10px_26px_rgba(15,34,48,0.07)]"
    >
      <AssetIcon type={asset.type} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-extrabold text-slate-950">{asset.name}</div>
        <div className="mt-1 truncate text-[11px] text-slate-400">
          {asset.platformName} · {subtitle}
        </div>
      </div>
      <div className="text-right">
        <div className="text-base font-black text-slate-950">
          {formatMoney(asset.currentValue).replace("¥", "")}
        </div>
        <div
          className={cn(
            "mt-1 text-xs font-bold",
            asset.profit >= 0 ? "text-red-600" : "text-emerald-700",
          )}
        >
          {asset.type === "deposit"
            ? `${asset.displayRate.toFixed(2)}%`
            : formatPercent(asset.profitRate)}
        </div>
      </div>
    </Link>
  );
}
