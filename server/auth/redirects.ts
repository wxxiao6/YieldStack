export function authErrorUrl(path: "/login" | "/register", message: string) {
  return `${path}?error=${encodeURIComponent(message)}`;
}

export function authNoticeUrl(path: "/login" | "/register", message: string) {
  return `${path}?notice=${encodeURIComponent(message)}`;
}
