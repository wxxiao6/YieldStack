export function authErrorUrl(path: "/login" | "/register", message: string) {
  return `${path}?error=${encodeURIComponent(message)}`;
}
