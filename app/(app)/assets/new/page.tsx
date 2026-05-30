import Link from "next/link";
import { Landmark, PiggyBank, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/cards";
import { PageHeader, PhonePage } from "@/components/ui/phone-page";

const entries = [
  {
    href: "/assets/new/fund",
    title: "基金",
    desc: "代码、份额、成本",
    icon: TrendingUp,
    color: "bg-emerald-600",
  },
  {
    href: "/assets/new/deposit",
    title: "存款",
    desc: "本金、利率、起息与到期",
    icon: Landmark,
    color: "bg-blue-500",
  },
  {
    href: "/assets/new/gold",
    title: "黄金",
    desc: "克重、买入均价、当前金价",
    icon: PiggyBank,
    color: "bg-amber-500",
  },
];

export default function NewAssetPage() {
  return (
    <PhonePage>
      <PageHeader title="添加资产" subtitle="选择需要录入的资产类型" />
      <div className="space-y-4 pb-2 pt-1">
        {entries.map((entry) => {
          const Icon = entry.icon;
          return (
            <Link key={entry.href} href={entry.href}>
              <Card className="flex items-center gap-4 p-5">
                <span className={`grid h-12 w-12 place-items-center rounded-full ${entry.color}`}>
                  <Icon className="h-6 w-6 text-white" />
                </span>
                <div className="flex-1">
                  <div className="text-base font-black text-slate-950">{entry.title}</div>
                  <div className="mt-1 text-xs text-slate-500">{entry.desc}</div>
                </div>
                <span className="text-xl text-slate-300">›</span>
              </Card>
            </Link>
          );
        })}
      </div>
    </PhonePage>
  );
}
