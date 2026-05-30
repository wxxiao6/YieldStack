import Link from "next/link";
import { Plus } from "lucide-react";
import { PhonePage } from "@/components/ui/phone-page";
import { signInAction } from "@/server/actions/auth";
import { isSupabaseConfigured } from "@/server/db/supabase";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const databaseConfigured = isSupabaseConfigured();

  return (
    <PhonePage withTabBar={false}>
      <section className="rounded-2xl bg-gradient-to-br from-slate-950 via-emerald-800 to-emerald-500 p-6 text-white shadow-[0_16px_32px_rgba(4,124,67,0.2)]">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight">YieldStack</h1>
            <p className="mt-3 text-sm">个人资产收益台账</p>
          </div>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white/15">
            <Plus className="h-7 w-7" />
          </span>
        </div>
        <p className="mt-8 text-sm text-emerald-50">登录后读取数据库资产数据</p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-black text-slate-950">欢迎回来</h2>
        <p className="mt-2 text-sm text-slate-500">请登录后查看你的资产数据</p>

        {!databaseConfigured ? (
          <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 p-3 text-sm font-bold text-amber-700">
            数据库未配置。请创建 Supabase 项目，执行 `supabase/schema.sql`，并填写环境变量。
          </div>
        ) : null}

        {params.error ? (
          <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
            {params.error}
          </div>
        ) : null}

        {params.notice ? (
          <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">
            {params.notice}
          </div>
        ) : null}

        <form action={signInAction} className="mt-6 space-y-4">
          <label className="block rounded-xl border border-slate-200 bg-white px-4 py-3">
            <span className="text-xs text-slate-400">登录账号</span>
            <input
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="mt-1 w-full bg-transparent text-sm font-medium text-slate-800 outline-none"
            />
          </label>
          <label className="block rounded-xl border border-slate-200 bg-white px-4 py-3">
            <span className="text-xs text-slate-400">登录密码</span>
            <input
              name="password"
              type="password"
              required
              placeholder="请输入密码"
              className="mt-1 w-full bg-transparent text-sm font-medium text-slate-800 outline-none"
            />
          </label>
          <button
            className="h-12 w-full rounded-xl bg-emerald-700 text-sm font-black text-white shadow-[0_10px_22px_rgba(4,124,67,0.18)] disabled:bg-slate-300 disabled:shadow-none"
            disabled={!databaseConfigured}
          >
            登录
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-700" />
            资产数据保存到数据库
          </div>
          <p className="mt-2 text-xs text-slate-500">本地仅保存临时登录与页面状态</p>
        </div>

        <div className="mt-10 flex items-center justify-center gap-8 text-xs">
          <span className="text-slate-400">忘记密码</span>
          <Link className="font-bold text-emerald-700" href="/register">
            创建账号
          </Link>
        </div>
      </section>
    </PhonePage>
  );
}
