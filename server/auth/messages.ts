export const EMAIL_CONFIRMATION_NOTICE =
  "账号已创建，请先打开验证邮件完成邮箱确认，再返回登录。";

type AuthErrorLike = {
  code?: string;
};

type RegistrationInput = {
  email: string;
  password: string;
  confirm: string;
  nickname: string;
};

export function getSignInErrorMessage(error: AuthErrorLike) {
  switch (error.code) {
    case "email_not_confirmed":
      return "邮箱尚未验证，请先打开验证邮件完成确认。";
    case "over_request_rate_limit":
      return "登录尝试次数过多，请稍后再试。";
    default:
      return "登录失败，请检查账号和密码。";
  }
}

export function getSignUpErrorMessage(error: AuthErrorLike) {
  switch (error.code) {
    case "email_address_invalid":
      return "邮箱地址不可用，请更换后再试。";
    case "email_address_not_authorized":
      return "当前邮箱暂不可用于注册，请联系管理员。";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "请求次数过多，请稍后再试。";
    case "signup_disabled":
    case "email_provider_disabled":
      return "当前暂不支持邮箱注册。";
    case "weak_password":
      return "密码强度不足，请设置更安全的密码。";
    default:
      return "创建账号失败，请稍后再试。";
  }
}

export function getRegistrationValidationMessage({
  email,
  password,
  confirm,
  nickname,
}: RegistrationInput) {
  if (!nickname.trim() || !email.trim() || !password) {
    return "请完整填写昵称、登录账号和密码。";
  }
  if (password !== confirm) {
    return "两次输入的密码不一致。";
  }
  return null;
}
