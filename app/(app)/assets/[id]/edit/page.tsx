import { notFound } from "next/navigation";
import { DateField, SelectField, TextAreaField, TextField } from "@/components/forms/fields";
import { PageHeader, PhonePage } from "@/components/ui/phone-page";
import {
  updateDepositAssetAction,
  updateFundAssetAction,
  updateGoldAssetAction,
} from "@/server/actions/assets";
import { requireUser } from "@/server/auth/user";
import { getAsset } from "@/server/db/assets";

export default async function EditAssetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const asset = await getAsset(user.id, id);
  if (!asset) notFound();

  return (
    <PhonePage>
      <PageHeader title="编辑资产" subtitle="基础信息更新时间会在保存后刷新" />
      {asset.type === "fund" ? (
        <form action={updateFundAssetAction} className="space-y-4">
          <input type="hidden" name="assetId" value={asset.id} />
          <TextField name="name" label="基金名称" defaultValue={asset.name} />
          <TextField name="fundCode" label="基金代码" defaultValue={asset.fundCode ?? ""} maxLength={6} />
          <TextField name="platformName" label="平台" defaultValue={asset.platformName} />
          <TextField name="shares" label="持有份额" type="number" step="0.0001" defaultValue={asset.shares} />
          <TextField name="costAmount" label="持仓成本（元）" type="number" step="0.01" defaultValue={asset.costAmount} />
          <TextAreaField name="note" label="备注" defaultValue={asset.note ?? ""} />
          <SubmitButton />
        </form>
      ) : null}
      {asset.type === "deposit" ? (
        <form action={updateDepositAssetAction} className="space-y-4">
          <input type="hidden" name="assetId" value={asset.id} />
          <TextField name="name" label="存款名称" defaultValue={asset.name} />
          <TextField name="platformName" label="银行 / 平台" defaultValue={asset.platformName} />
          <SelectField name="depositType" label="存款类型" defaultValue={asset.depositType}>
            <option value="demand">活期</option>
            <option value="fixed">定期</option>
            <option value="large_cd">大额存单</option>
          </SelectField>
          <TextField name="principal" label="本金（元）" type="number" step="0.01" defaultValue={asset.principal} />
          <TextField name="annualRate" label="年利率（%）" type="number" step="0.0001" defaultValue={asset.annualRate} />
          <DateField name="startDate" label="起息日" defaultValue={asset.startDate} />
          <DateField name="endDate" label="到期日" defaultValue={asset.endDate} />
          <SelectField name="interestMode" label="计息方式" defaultValue={asset.interestMode}>
            <option value="simple">单利</option>
            <option value="compound">复利</option>
          </SelectField>
          <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">
            自动续存
            <input
              name="autoRollover"
              type="checkbox"
              defaultChecked={asset.autoRollover}
              className="h-5 w-5 accent-emerald-700"
            />
          </label>
          <TextAreaField name="note" label="备注" defaultValue={asset.note ?? ""} />
          <SubmitButton />
        </form>
      ) : null}
      {asset.type === "gold" ? (
        <form action={updateGoldAssetAction} className="space-y-4">
          <input type="hidden" name="assetId" value={asset.id} />
          <TextField name="name" label="黄金名称" defaultValue={asset.name} />
          <TextField name="platformName" label="平台 / 存放位置" defaultValue={asset.platformName} />
          <SelectField name="goldType" label="黄金类型" defaultValue={asset.goldType}>
            <option value="accumulated">积存金</option>
            <option value="physical">实物金</option>
            <option value="paper">纸黄金</option>
            <option value="other">其他</option>
          </SelectField>
          <TextField name="grams" label="克重（g）" type="number" step="0.0001" defaultValue={asset.grams} />
          <TextField name="buyPrice" label="买入均价（元/g）" type="number" step="0.01" defaultValue={asset.buyPrice} />
          <TextAreaField name="note" label="备注" defaultValue={asset.note ?? ""} />
          <SubmitButton />
        </form>
      ) : null}
    </PhonePage>
  );
}

function SubmitButton() {
  return (
    <button className="h-12 w-full rounded-xl bg-emerald-700 text-sm font-black text-white shadow-[0_10px_22px_rgba(4,124,67,0.18)]">
      保存修改
    </button>
  );
}
