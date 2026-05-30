"use client";

import { PhonePage } from "@/components/ui/phone-page";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <PhonePage>
      <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
        <h1 className="text-lg font-black text-red-700">页面加载失败</h1>
        <p className="mt-2 text-sm text-red-600">请稍后重试，或重新登录后再打开。</p>
        <button
          onClick={reset}
          className="mt-5 h-11 rounded-xl bg-red-600 px-5 text-sm font-black text-white"
        >
          重试
        </button>
      </div>
    </PhonePage>
  );
}
