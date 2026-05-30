import Link from "next/link";
import { BadgeDollarSign, Save } from "lucide-react";
import { Card } from "@/components/ui/cards";
import { PhonePage } from "@/components/ui/phone-page";
import type { CalculatedAsset, QdiiQuotaRecord, QdiiQuotaStatus } from "@/domain/assets/types";
import { calculateAssets } from "@/domain/calculations/assets";
import { formatMoney } from "@/lib/format/money";
import { cn } from "@/lib/utils";
import { updateQdiiQuotasAction } from "@/server/actions/qdii-quotas";
import { requireUser } from "@/server/auth/user";
import { listAssets } from "@/server/db/assets";
import { listQdiiQuotaRecordsByDate } from "@/server/db/qdii-quotas";

export default async function QdiiQuotaPage() {
  const user = await requireUser();
  const quotaDate = todayDate();
  const [rawAssets, quotaRecords] = await Promise.all([
    listAssets(user.id),
    listQdiiQuotaRecordsByDate(user.id, quotaDate),
  ]);
  const quotaByAssetKey = new Map(quotaRecords.map((record) => [quotaRecordKey(record.fundCode, record.platformName), record]));
  const assets = calculateAssets(rawAssets);
  const fundAssets = assets.filter(isFundAsset);
  const qdiiAssets = fundAssets.filter(isQdiiLikeFund);
  const visibleAssets = qdiiAssets.length ? qdiiAssets : fundAssets;
  const recordedCount = visibleAssets.filter((asset) => asset.fundCode && quotaByAssetKey.has(quotaRecordKey(asset.fundCode, asset.platformName))).length;

  return (
    <PhonePage>
      <header className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950">额度监控</h1>
          <p className="mt-1 text-xs font-bold text-slate-500">{quotaDate} · QDII 基金按平台记录</p>
        </div>
        <Link
          href="/assets/new/fund"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-700 text-white shadow-[0_10px_22px_rgba(4,124,67,0.18)]"
          aria-label="添加基金"
        >
          <BadgeDollarSign className="h-5 w-5" />
        </Link>
      </header>

      <Card className="mb-5 p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700">
            <BadgeDollarSign className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-black text-slate-950">今日额度关注</div>
            <div className="mt-2 text-[30px] font-black leading-none text-slate-950">
              {recordedCount} / {visibleAssets.length}
            </div>
            <div className="mt-2 text-xs font-bold text-slate-500">
              从数据库读取今日记录；未录入时不伪造额度金额。
            </div>
          </div>
          {visibleAssets.length ? (
            <button
              form="qdii-quota-form"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-emerald-700 px-4 text-xs font-black text-white shadow-[0_10px_22px_rgba(4,124,67,0.18)]"
            >
              <Save className="h-3.5 w-3.5" />
              保存
            </button>
          ) : null}
        </div>
      </Card>

      <form id="qdii-quota-form" action={updateQdiiQuotasAction} className="space-y-3">
        <input type="hidden" name="quotaDate" value={quotaDate} />
        {visibleAssets.length ? (
          visibleAssets.map((asset) => (
            <QuotaAssetCard
              key={asset.id}
              asset={asset}
              record={asset.fundCode ? quotaByAssetKey.get(quotaRecordKey(asset.fundCode, asset.platformName)) : undefined}
            />
          ))
        ) : (
          <Card className="p-5 text-sm font-bold text-slate-500">
            暂无基金资产，可先添加 QDII 基金后记录额度。
          </Card>
        )}
      </form>
    </PhonePage>
  );
}

function QuotaAssetCard({
  asset,
  record,
}: {
  asset: CalculatedAsset & { type: "fund" };
  record?: QdiiQuotaRecord;
}) {
  const canRecord = Boolean(asset.fundCode);

  return (
    <Card className="p-4">
      {canRecord ? (
        <>
          <input type="hidden" name="quotaKey" value={asset.id} />
          <input type="hidden" name={`fundCode:${asset.id}`} value={asset.fundCode ?? ""} />
          <input type="hidden" name={`platformName:${asset.id}`} value={asset.platformName} />
        </>
      ) : null}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="truncate text-sm font-black text-slate-950">{asset.name}</div>
          <div className="mt-1 truncate text-xs font-bold text-slate-500">
            {asset.platformName} · {asset.fundCode ?? "未记录代码"}
          </div>
          <div className="mt-1 text-xs font-bold text-slate-400">
            持仓市值 {formatMoney(asset.currentValue, { compact: true })}
          </div>
        </div>
        <span className={cn("shrink-0 rounded-full px-3 py-1 text-xs font-black", quotaStatusClass(record?.quotaStatus, canRecord))}>
          {quotaStatusLabel(record?.quotaStatus, canRecord)}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_118px] gap-2">
        <label className="min-w-0">
          <span className="sr-only">额度金额</span>
          <input
            name={`quotaAmount:${asset.id}`}
            type="number"
            step="0.01"
            placeholder={canRecord ? "额度金额，可空" : "先补充基金代码"}
            defaultValue={record?.quotaAmount ?? ""}
            disabled={!canRecord}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-black text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-emerald-500 focus:bg-white disabled:text-slate-300"
            aria-label={`${asset.name}额度金额`}
          />
        </label>
        <label className="min-w-0">
          <span className="sr-only">额度状态</span>
          <select
            name={`quotaStatus:${asset.id}`}
            defaultValue={record?.quotaStatus ?? "unknown"}
            disabled={!canRecord}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-black text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white disabled:text-slate-300"
            aria-label={`${asset.name}额度状态`}
          >
            <option value="unknown">未知</option>
            <option value="available">可买</option>
            <option value="limited">限额</option>
            <option value="suspended">暂停</option>
          </select>
        </label>
      </div>
    </Card>
  );
}

function isFundAsset(asset: CalculatedAsset): asset is CalculatedAsset & { type: "fund" } {
  return asset.type === "fund";
}

function isQdiiLikeFund(asset: CalculatedAsset): asset is CalculatedAsset & { type: "fund" } {
  if (asset.type !== "fund") return false;
  const text = `${asset.name} ${asset.fundCode ?? ""}`.replace(/\s+/g, "").toLowerCase();
  return (
    text.includes("qdii") ||
    text.includes("纳斯达克") ||
    text.includes("纳指") ||
    text.includes("nasdaq") ||
    text.includes("nas100") ||
    text.includes("qqq")
  );
}

function quotaRecordKey(fundCode: string, platformName: string) {
  return `${fundCode}::${platformName}`;
}

function quotaStatusLabel(status: QdiiQuotaStatus | undefined, canRecord: boolean) {
  if (!canRecord) return "缺代码";
  if (status === "available") return "可买";
  if (status === "limited") return "限额";
  if (status === "suspended") return "暂停";
  return "待记录";
}

function quotaStatusClass(status: QdiiQuotaStatus | undefined, canRecord: boolean) {
  if (!canRecord) return "bg-slate-100 text-slate-500";
  if (status === "available") return "bg-emerald-50 text-emerald-700";
  if (status === "limited") return "bg-amber-50 text-amber-700";
  if (status === "suspended") return "bg-red-50 text-red-600";
  return "bg-slate-100 text-slate-500";
}

function todayDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
