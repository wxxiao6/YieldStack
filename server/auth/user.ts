import { redirect } from "next/navigation";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/server/db/supabase";
import { authErrorUrl } from "@/server/auth/redirects";
import type { UserProfile } from "@/domain/assets/types";

export async function getCurrentUser(): Promise<UserProfile | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname, avatar_url, created_at, last_login_at")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    id: user.id,
    email: user.email ?? "",
    nickname: profile?.nickname ?? user.email?.split("@")[0] ?? "用户",
    avatarUrl: profile?.avatar_url ?? null,
    createdAt: profile?.created_at ?? user.created_at,
    lastLoginAt: profile?.last_login_at ?? new Date().toISOString(),
  };
}

export async function requireUser() {
  if (!isSupabaseConfigured()) {
    redirect(authErrorUrl("/login", "请先配置 Supabase 数据库环境变量"));
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
