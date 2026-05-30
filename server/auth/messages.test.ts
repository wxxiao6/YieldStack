import { describe, expect, it } from "vitest";
import {
  getRegistrationValidationMessage,
  getSignInErrorMessage,
  getSignUpErrorMessage,
} from "@/server/auth/messages";

describe("auth messages", () => {
  it("shows a specific message when the email is not confirmed", () => {
    expect(getSignInErrorMessage({ code: "email_not_confirmed" })).toContain(
      "邮箱尚未验证",
    );
  });

  it("keeps invalid credentials intentionally generic", () => {
    expect(getSignInErrorMessage({ code: "invalid_credentials" })).toBe(
      "登录失败，请检查账号和密码。",
    );
  });

  it("shows a rate limit message for repeated login attempts", () => {
    expect(getSignInErrorMessage({ code: "over_request_rate_limit" })).toContain(
      "稍后再试",
    );
  });

  it("shows a useful message for weak signup passwords", () => {
    expect(getSignUpErrorMessage({ code: "weak_password" })).toContain(
      "密码强度不足",
    );
  });
});

describe("registration validation", () => {
  it("rejects mismatched passwords", () => {
    expect(
      getRegistrationValidationMessage({
        nickname: "Alice",
        email: "alice@example.com",
        password: "password-1",
        confirm: "password-2",
      }),
    ).toBe("两次输入的密码不一致。");
  });

  it("accepts a complete registration form", () => {
    expect(
      getRegistrationValidationMessage({
        nickname: "Alice",
        email: "alice@example.com",
        password: "password-1",
        confirm: "password-1",
      }),
    ).toBeNull();
  });
});
