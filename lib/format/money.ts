export function formatMoney(value: number, options?: { compact?: boolean }) {
  if (options?.compact) {
    if (Math.abs(value) >= 10000) {
      return `¥${(value / 10000).toFixed(value >= 100000 ? 0 : 1)}万`;
    }
  }

  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPlainMoney(value: number) {
  return new Intl.NumberFormat("zh-CN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}
