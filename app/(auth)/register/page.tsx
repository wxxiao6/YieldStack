import Link from "next/link";
import { PhonePage, PageHeader } from "@/components/ui/phone-page";
import { Card } from "@/components/ui/cards";
import { signUpAction } from "@/server/actions/auth";
import { isSupabaseConfigured } from "@/server/db/supabase";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const databaseConfigured = isSupabaseConfigured();

  return (
    <PhonePage withTabBar={false}>
      <PageHeader title="创建账号" subtitle="账号用于隔离和保存个人资产数据" />
      {!databaseConfigured ? (
        <div className="mb-5 rounded-xl border border-amber-100 bg-amber-50 p-3 text-sm font-bold text-amber-700">
          数据库未配置。请创建 Supabase 项目，执行 `supabase/schema.sql`，并填写环境变量。
        </div>
      ) : null}
      {params.error ? (
        <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
          {params.error}
        </div>
      ) : null}
      <form action={signUpAction} className="space-y-4">
        <TextField name="nickname" label="昵称" placeholder="请输入昵称" />
        <TextField name="email" label="登录账号" placeholder="you@example.com" />
        <TextField name="password" label="设置密码" placeholder="请输入密码" type="password" />
        <TextField name="confirm" label="确认密码" placeholder="再次输入密码" type="password" />
        <button
          className="h-12 w-full rounded-xl bg-emerald-700 text-sm font-black text-white disabled:bg-slate-300"
          disabled={!databaseConfigured}
        >
          创建并登录
        </button>
      </form>
      <Card className="mt-8 p-5">
        <h2 className="font-black text-slate-950">创建后初始化数据空间</h2>
        <p className="mt-2 text-sm text-slate-500">
          资产、价格更新、统计结果都归属该账号，更换设备登录可继续查看。
        </p>
      </Card>
      <div className="mt-10 flex justify-center gap-2 text-xs">
        <span className="text-slate-400">已有账号？</span>
        <Link href="/login" className="font-bold text-emerald-700">
          去登录
        </Link>
      </div>
    </PhonePage>
  );
}

function TextField({
  name,
  label,
  placeholder,
  type = "text",
}: {
  name: string;
  label: string;
  placeholder: string;
  type?: string;
}) {
  return (
    <label className="block rounded-xl border border-slate-200 bg-white px-4 py-3">
      <span className="text-xs text-slate-400">{label}</span>
      <input
        name={name}
        type={type}
        required
        placeholder={placeholder}
        className="mt-1 w-full bg-transparent text-sm font-medium text-slate-800 outline-none"
      />
    </label>
  );
}
