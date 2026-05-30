import { LogOut } from "lucide-react";
import { Card } from "@/components/ui/cards";
import { PageHeader, PhonePage } from "@/components/ui/phone-page";
import { formatShortDateTime } from "@/lib/format/date";
import { signOutAction } from "@/server/actions/auth";
import { requireUser } from "@/server/auth/user";

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <PhonePage>
      <PageHeader title="设置" subtitle="用户信息与账号" />

      <Card className="p-5">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-emerald-700 text-xl font-black text-white">
            {user.nickname.slice(0, 1)}
          </div>
          <div className="min-w-0">
            <div className="text-lg font-black text-slate-950">{user.nickname}</div>
            <div className="mt-1 truncate text-xs text-slate-500">{user.email}</div>
          </div>
        </div>
        <div className="mt-5 divide-y divide-slate-100 text-sm">
          <InfoRow label="创建时间" value={formatShortDateTime(user.createdAt)} />
          <InfoRow label="最近登录" value={formatShortDateTime(user.lastLoginAt)} />
        </div>
      </Card>

      <form action={signOutAction} className="mt-6">
        <button className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 text-sm font-black text-white">
          <LogOut className="h-4 w-4" />
          退出登录
        </button>
      </form>
    </PhonePage>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-slate-500">{label}</span>
      <span className="font-bold text-slate-900">{value}</span>
    </div>
  );
}
