import { TextAreaField, TextField } from "@/components/forms/fields";
import { PageHeader, PhonePage } from "@/components/ui/phone-page";
import { createFundAssetAction } from "@/server/actions/assets";

export default function NewFundPage() {
  return (
    <PhonePage>
      <PageHeader title="添加基金" subtitle="输入基金代码，系统会自动拉取基金名称" />
      <form action={createFundAssetAction} className="space-y-4 pb-2 pt-1">
        <TextField name="fundCode" label="基金代码" placeholder="6位基金代码" maxLength={6} />
        <TextField name="platformName" label="平台" placeholder="请输入购买平台" />
        <TextField name="shares" label="持有份额" type="number" step="0.0001" placeholder="请输入份额" />
        <TextField name="costAmount" label="持仓成本（元）" type="number" step="0.01" placeholder="请输入成本" />
        <TextAreaField name="note" label="备注" placeholder="可选" />
        <button className="h-12 w-full rounded-xl bg-emerald-700 text-sm font-black text-white shadow-[0_10px_22px_rgba(4,124,67,0.18)]">
          保存资产
        </button>
      </form>
    </PhonePage>
  );
}
