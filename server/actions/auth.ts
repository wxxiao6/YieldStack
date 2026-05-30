"use server";

import { redirect } from "next/navigation";
import {
  EMAIL_CONFIRMATION_NOTICE,
  getRegistrationValidationMessage,
  getSignInErrorMessage,
  getSignUpErrorMessage,
} from "@/server/auth/messages";
import { authErrorUrl, authNoticeUrl } from "@/server/auth/redirects";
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
    redirect(authErrorUrl("/login", getSignInErrorMessage(error)));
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
  const confirm = String(formData.get("confirm") ?? "");
  const nickname = String(formData.get("nickname") ?? "");
  const validationMessage = getRegistrationValidationMessage({
    email,
    password,
    confirm,
    nickname,
  });
  if (validationMessage) {
    redirect(authErrorUrl("/register", validationMessage));
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { nickname },
    },
  });
  if (error) {
    redirect(authErrorUrl("/register", getSignUpErrorMessage(error)));
  }

  if (data.user && data.session) {
    await supabase
      .from("profiles")
      .upsert({
        user_id: data.user.id,
        nickname,
        last_login_at: new Date().toISOString(),
      });
  }

  if (!data.session) {
    redirect(authNoticeUrl("/login", EMAIL_CONFIRMATION_NOTICE));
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
