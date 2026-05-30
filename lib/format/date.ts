export function formatDate(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatShortDateTime(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function daysBetween(start: string | Date, end: string | Date) {
  const startDate = typeof start === "string" ? new Date(start) : new Date(start.getTime());
  const endDate = typeof end === "string" ? new Date(end) : new Date(end.getTime());
  const diff = endDate.setHours(0, 0, 0, 0) - startDate.setHours(0, 0, 0, 0);
  return Math.max(0, Math.ceil(diff / 86_400_000));
}
