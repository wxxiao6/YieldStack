import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DateField, SelectField, TextAreaField, TextField } from "@/components/forms/fields";
import { PageHeader, PhonePage } from "@/components/ui/phone-page";
import { createDepositAssetAction } from "@/server/actions/assets";

export default function NewDepositPage() {
  return (
    <PhonePage>
      <Link
        href="/assets/new"
        className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600"
      >
        <ArrowLeft className="h-4 w-4" />
        返回
      </Link>
      <PageHeader title="添加存款" subtitle="静态资产，重点展示总额和到期提醒" />
      <form action={createDepositAssetAction} className="space-y-4 pb-2 pt-1">
        <TextField name="platformName" label="银行 / 平台" placeholder="请输入银行或平台" />
        <SelectField name="depositType" label="存款类型" defaultValue="fixed">
          <option value="demand">活期</option>
          <option value="fixed">定期</option>
          <option value="large_cd">大额存单</option>
        </SelectField>
        <TextField name="principal" label="本金（元）" type="number" step="0.01" placeholder="请输入本金" />
        <TextField name="annualRate" label="年利率（%）" type="number" step="0.0001" placeholder="请输入年利率" />
        <DateField name="startDate" label="起息日" />
        <DateField name="endDate" label="到期日" />
        <SelectField name="interestMode" label="计息方式" defaultValue="simple">
          <option value="simple">单利</option>
          <option value="compound">复利</option>
        </SelectField>
        <TextAreaField name="note" label="备注" placeholder="可选" />
        <button className="h-12 w-full rounded-xl bg-emerald-700 text-sm font-black text-white shadow-[0_10px_22px_rgba(4,124,67,0.18)]">
          保存资产
        </button>
      </form>
    </PhonePage>
  );
}
