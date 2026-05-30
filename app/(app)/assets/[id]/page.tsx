import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit3, Trash2 } from "lucide-react";
import { AssetIcon } from "@/components/asset/asset-icon";
import { Card } from "@/components/ui/cards";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { PageHeader, PhonePage } from "@/components/ui/phone-page";
import { calculateAsset } from "@/domain/calculations/assets";
import { formatDate, formatShortDateTime } from "@/lib/format/date";
import { formatMoney, formatPercent } from "@/lib/format/money";
import { deleteAssetAction } from "@/server/actions/assets";
import { requireUser } from "@/server/auth/user";
import { getAsset } from "@/server/db/assets";

export default async function AssetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const rawAsset = await getAsset(user.id, id);
  if (!rawAsset) notFound();

  const asset = calculateAsset(rawAsset);

  return (
    <PhonePage>
      <PageHeader
        title="资产详情"
        subtitle={asset.platformName}
        action={
          <Link
            href={`/assets/${asset.id}/edit`}
            className="grid h-11 w-11 place-items-center rounded-full bg-white text-emerald-700 shadow-[0_8px_20px_rgba(15,34,48,0.08)]"
            aria-label="编辑资产"
          >
            <Edit3 className="h-5 w-5" />
          </Link>
        }
      />

      <Card className="p-5">
        <div className="flex items-center gap-4">
          <AssetIcon type={asset.type} className="h-12 w-12" />
          <div className="min-w-0">
            <h2 className="truncate text-lg font-black text-slate-950">{asset.name}</h2>
            <p className="mt-1 text-xs text-slate-500">{assetTypeLabel(asset.type)}</p>
          </div>
        </div>
        <div className="mt-6 text-3xl font-black text-slate-950">
          {formatMoney(asset.currentValue).replace("¥", "")}
        </div>
        <div className="mt-2 text-sm font-bold text-red-600">
          {formatMoney(asset.profit)} · {formatPercent(asset.profitRate)}
        </div>
      </Card>

      <Card className="mt-5 divide-y divide-slate-100 p-5">
        <DetailRow label="资产平台" value={asset.platformName} />
        <DetailRow label="持仓成本" value={formatMoney(asset.cost)} />
        {asset.type === "fund" ? (
          <>
            <DetailRow label="基金代码" value={asset.fundCode ?? "未记录代码"} />
            <DetailRow label="持有份额" value={asset.shares.toLocaleString("zh-CN")} />
            <DetailRow label="当前净值" value={asset.currentNav.toFixed(6)} />
            <DetailRow label="净值日期" value={formatDate(asset.navDate)} />
          </>
        ) : null}
        {asset.type === "deposit" ? (
          <>
            <DetailRow label="本金" value={formatMoney(asset.principal)} />
            <DetailRow label="年利率" value={`${asset.annualRate.toFixed(2)}%`} />
            <DetailRow label="起息日" value={formatDate(asset.startDate)} />
            <DetailRow label="到期日" value={formatDate(asset.endDate)} />
            <DetailRow label="距离到期" value={`${asset.daysToMaturity ?? 0} 天`} />
            <DetailRow label="到期本息" value={formatMoney(asset.maturityValue ?? 0)} />
          </>
        ) : null}
        {asset.type === "gold" ? (
          <>
            <DetailRow label="黄金类型" value={goldTypeLabel(asset.goldType)} />
            <DetailRow label="持有克重" value={`${asset.grams.toLocaleString("zh-CN")} g`} />
            <DetailRow label="买入均价" value={`${asset.buyPrice.toFixed(2)} 元/g`} />
            <DetailRow label="当前金价" value={`${asset.currentGoldPrice.toFixed(2)} 元/g`} />
            <DetailRow label="价格日期" value={formatDate(asset.priceDate)} />
          </>
        ) : null}
        <DetailRow label="基础信息更新" value={formatShortDateTime(asset.assetInfoUpdatedAt)} />
        <DetailRow
          label="价格信息更新"
          value={asset.priceInfoUpdatedAt ? formatShortDateTime(asset.priceInfoUpdatedAt) : "不适用"}
        />
      </Card>

      {asset.note ? (
        <Card className="mt-5 p-5 text-sm leading-6 text-slate-600">{asset.note}</Card>
      ) : null}

      <form action={deleteAssetAction} className="mt-6">
        <input type="hidden" name="assetId" value={asset.id} />
        <ConfirmSubmitButton
          message="确定删除这笔资产吗？删除后只会影响当前账号。"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 text-sm font-black text-red-600"
        >
          <Trash2 className="h-4 w-4" />
          删除资产
        </ConfirmSubmitButton>
      </form>
    </PhonePage>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-bold text-slate-900">{value}</span>
    </div>
  );
}

function assetTypeLabel(type: string) {
  if (type === "fund") return "基金资产";
  if (type === "deposit") return "银行存款";
  return "黄金资产";
}

function goldTypeLabel(type: string) {
  if (type === "accumulated") return "积存金";
  if (type === "physical") return "实物金";
  if (type === "paper") return "纸黄金";
  return "其他";
}
