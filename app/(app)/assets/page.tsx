import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { AssetListItem } from "@/components/asset/asset-list-item";
import { Card, Pill } from "@/components/ui/cards";
import { PageHeader, PhonePage } from "@/components/ui/phone-page";
import type { AssetType } from "@/domain/assets/types";
import { calculateAssets } from "@/domain/calculations/assets";
import { requireUser } from "@/server/auth/user";
import { listAssets } from "@/server/db/assets";

const typeTabs: Array<{ label: string; value: AssetType | "all" }> = [
  { label: "全部", value: "all" },
  { label: "基金", value: "fund" },
  { label: "存款", value: "deposit" },
  { label: "黄金", value: "gold" },
];

export default async function AssetsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: AssetType | "all"; platform?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const assets = calculateAssets(await listAssets(user.id));
  const type = params.type ?? "all";
  const platform = params.platform;
  const platforms = Array.from(new Set(assets.map((asset) => asset.platformName)));
  const filtered = assets.filter((asset) => {
    const typeMatched = type === "all" || asset.type === type;
    const platformMatched = !platform || asset.platformName === platform;
    return typeMatched && platformMatched;
  });

  return (
    <PhonePage>
      <PageHeader
        title="资产"
        subtitle={`资产（${filtered.length}）`}
        action={
          <Link
            href="/assets/new"
            className="grid h-11 w-11 place-items-center rounded-full bg-emerald-700 text-white shadow-[0_10px_22px_rgba(4,124,67,0.18)]"
            aria-label="添加资产"
          >
            <Plus className="h-6 w-6" />
          </Link>
        }
      />

      <div className="hide-scrollbar -mx-6 flex flex-nowrap gap-3 overflow-x-auto px-6 pb-3">
        {typeTabs.map((tab) => (
          <Link
            key={tab.value}
            href={tab.value === "all" ? "/assets" : `/assets?type=${tab.value}`}
            className="shrink-0"
          >
            <Pill active={type === tab.value}>{tab.label}</Pill>
          </Link>
        ))}
      </div>

      <div className="hide-scrollbar -mx-6 flex flex-nowrap gap-2 overflow-x-auto px-6 pb-5 pt-1">
        <Link href={type === "all" ? "/assets" : `/assets?type=${type}`} className="shrink-0">
          <Pill active={!platform} className="h-9 gap-2 px-5">
            <Search className="h-3.5 w-3.5" />
            全平台
          </Pill>
        </Link>
        {platforms.map((item) => (
          <Link
            key={item}
            href={`/assets?type=${type}&platform=${encodeURIComponent(item)}`}
            className="shrink-0"
          >
            <Pill active={platform === item} className="h-9 px-5">
              {item}
            </Pill>
          </Link>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length ? (
          filtered.map((asset) => <AssetListItem key={asset.id} asset={asset} />)
        ) : (
          <Card className="p-5 text-sm text-slate-500">暂无资产，可先添加基金、存款或黄金。</Card>
        )}
      </div>
    </PhonePage>
  );
}
