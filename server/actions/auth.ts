"use server";

import { redirect } from "next/navigation";
import { authErrorUrl } from "@/server/auth/redirects";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/server/db/supabase";

export async function signInAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    redirect(authErrorUrl("/login", "请先配置 Supabase 数据库环境变量"));
  }

  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    redirect(authErrorUrl("/login", "登录失败，请检查账号和密码"));
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    await supabase
      .from("profiles")
      .update({ last_login_at: new Date().toISOString() })
      .eq("user_id", user.id);
  }
  redirect("/");
}

export async function signUpAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    redirect(authErrorUrl("/register", "请先配置 Supabase 数据库环境变量"));
  }

  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const nickname = String(formData.get("nickname") ?? "");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { nickname },
    },
  });
  if (error) {
    redirect(authErrorUrl("/register", "创建账号失败"));
  }

  if (data.user) {
    await supabase
      .from("profiles")
      .upsert({
        user_id: data.user.id,
        nickname,
        last_login_at: new Date().toISOString(),
      });
  }

  redirect("/");
}

export async function signOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
