import { DateField, SelectField, TextAreaField, TextField } from "@/components/forms/fields";
import { PageHeader, PhonePage } from "@/components/ui/phone-page";
import { createGoldAssetAction } from "@/server/actions/assets";

export default function NewGoldPage() {
  return (
    <PhonePage>
      <PageHeader title="添加黄金" subtitle="动态资产，后续可单独更新金价" />
      <form action={createGoldAssetAction} className="space-y-4 pb-2 pt-1">
        <TextField name="name" label="黄金名称" placeholder="请输入黄金资产名称" />
        <TextField name="platformName" label="平台 / 存放位置" placeholder="请输入平台或存放位置" />
        <SelectField name="goldType" label="黄金类型" defaultValue="accumulated">
          <option value="accumulated">积存金</option>
          <option value="physical">实物金</option>
          <option value="paper">纸黄金</option>
          <option value="other">其他</option>
        </SelectField>
        <TextField name="grams" label="克重（g）" type="number" step="0.0001" placeholder="请输入克重" />
        <TextField name="buyPrice" label="买入均价（元/g）" type="number" step="0.01" placeholder="请输入买入均价" />
        <TextField name="currentGoldPrice" label="当前金价（元/g）" type="number" step="0.01" placeholder="请输入当前金价" />
        <DateField name="priceDate" label="价格日期" />
        <TextAreaField name="note" label="备注" placeholder="可选" />
        <button className="h-12 w-full rounded-xl bg-emerald-700 text-sm font-black text-white shadow-[0_10px_22px_rgba(4,124,67,0.18)]">
          保存资产
        </button>
      </form>
    </PhonePage>
  );
}
