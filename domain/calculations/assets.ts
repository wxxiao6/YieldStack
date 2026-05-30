import { daysBetween } from "@/lib/format/date";
import type {
  Asset,
  AssetPriceUpdatePoint,
  CalculatedAsset,
  DynamicDashboardSummary,
  DynamicLedgerAsset,
  DynamicLedgerSummary,
  DynamicLedgerThemeSummary,
  DynamicThemeKey,
  DynamicThemeSummary,
  DashboardSummary,
  DepositAsset,
  FundAsset,
  GoldAsset,
} from "@/domain/assets/types";

export function calculateFund(asset: FundAsset): CalculatedAsset {
  const currentValue = asset.shares * asset.currentNav;
  const profit = currentValue - asset.costAmount;
  const profitRate = asset.costAmount === 0 ? 0 : (profit / asset.costAmount) * 100;

  return {
    ...asset,
    currentValue,
    cost: asset.costAmount,
    profit,
    profitRate,
    displayRate: profitRate,
  };
}

export function calculateDeposit(asset: DepositAsset, now: Date = new Date()): CalculatedAsset {
  const heldDays = daysBetween(asset.startDate, now);
  const totalDays = daysBetween(asset.startDate, asset.endDate);
  const elapsedDays = Math.min(heldDays, totalDays);
  const currentInterest = calculateInterest(
    asset.principal,
    asset.annualRate,
    elapsedDays,
    asset.interestMode,
  );
  const maturityInterest = calculateInterest(
    asset.principal,
    asset.annualRate,
    totalDays,
    asset.interestMode,
  );
  const currentValue = asset.principal + currentInterest;
  const profitRate = asset.principal === 0 ? 0 : (currentInterest / asset.principal) * 100;

  return {
    ...asset,
    currentValue,
    cost: asset.principal,
    profit: currentInterest,
    profitRate,
    displayRate: asset.annualRate,
    daysToMaturity: daysBetween(now, asset.endDate),
    maturityValue: asset.principal + maturityInterest,
    maturityInterest,
  };
}

export function calculateGold(asset: GoldAsset): CalculatedAsset {
  const currentValue = asset.grams * asset.currentGoldPrice;
  const cost = asset.grams * asset.buyPrice;
  const profit = currentValue - cost;
  const profitRate = cost === 0 ? 0 : (profit / cost) * 100;

  return {
    ...asset,
    currentValue,
    cost,
    profit,
    profitRate,
    displayRate: profitRate,
  };
}

export function calculateAsset(asset: Asset, now: Date = new Date()): CalculatedAsset {
  switch (asset.type) {
    case "fund":
      return calculateFund(asset);
    case "deposit":
      return calculateDeposit(asset, now);
    case "gold":
      return calculateGold(asset);
  }
}

export function calculateAssets(assets: Asset[], now: Date = new Date()) {
  return assets.map((asset) => calculateAsset(asset, now));
}

export function summarizeAssets(assets: Asset[], now: Date = new Date()): DashboardSummary {
  const calculated = calculateAssets(assets, now);
  const totalValue = sum(calculated.map((asset) => asset.currentValue));
  const totalCost = sum(calculated.map((asset) => asset.cost));
  const totalProfit = sum(calculated.map((asset) => asset.profit));
  const totalProfitRate = totalCost === 0 ? 0 : (totalProfit / totalCost) * 100;
  const fundValue = sum(
    calculated.filter((asset) => asset.type === "fund").map((asset) => asset.currentValue),
  );
  const depositValue = sum(
    calculated.filter((asset) => asset.type === "deposit").map((asset) => asset.currentValue),
  );
  const goldValue = sum(
    calculated.filter((asset) => asset.type === "gold").map((asset) => asset.currentValue),
  );

  return {
    totalValue,
    totalCost,
    totalProfit,
    totalProfitRate,
    fundValue,
    depositValue,
    goldValue,
    dynamicAssets: calculated
      .filter((asset) => asset.type === "fund" || asset.type === "gold")
      .sort((a, b) => compareDateDesc(a.priceInfoUpdatedAt, b.priceInfoUpdatedAt))
      .slice(0, 4),
    maturityReminders: calculated
      .filter((asset) => asset.type === "deposit" && (asset.daysToMaturity ?? 9999) <= 90)
      .sort((a, b) => (a.daysToMaturity ?? 9999) - (b.daysToMaturity ?? 9999)),
  };
}

export function summarizeDynamicDashboard(
  assets: Asset[],
  now: Date = new Date(),
): DynamicDashboardSummary {
  const calculated = calculateAssets(assets, now);
  const dynamicAssets = calculated.filter(isDynamicCalculatedAsset);
  const fundAssets = dynamicAssets.filter((asset) => asset.type === "fund");
  const goldAssets = dynamicAssets.filter((asset) => asset.type === "gold");
  const todayKey = formatDateKey(now);
  const latestUpdates = [...dynamicAssets]
    .sort((a, b) => compareDateDesc(a.priceInfoUpdatedAt, b.priceInfoUpdatedAt))
    .slice(0, 6);
  const updatedTodayAssets = latestUpdates.filter((asset) => isUpdatedToday(asset, todayKey));
  const pendingUpdates = [...dynamicAssets]
    .filter((asset) => !isUpdatedToday(asset, todayKey))
    .sort((a, b) => compareDateAsc(a.priceInfoUpdatedAt, b.priceInfoUpdatedAt))
    .slice(0, 6);

  const totalDynamicValue = sum(dynamicAssets.map((asset) => asset.currentValue));
  const totalDynamicCost = sum(dynamicAssets.map((asset) => asset.cost));
  const totalDynamicProfit = sum(dynamicAssets.map((asset) => asset.profit));
  const totalDynamicProfitRate = totalDynamicCost === 0 ? 0 : (totalDynamicProfit / totalDynamicCost) * 100;
  const fundValue = sum(fundAssets.map((asset) => asset.currentValue));
  const fundCost = sum(fundAssets.map((asset) => asset.cost));
  const fundProfit = sum(fundAssets.map((asset) => asset.profit));
  const goldValue = sum(goldAssets.map((asset) => asset.currentValue));
  const goldCost = sum(goldAssets.map((asset) => asset.cost));
  const goldProfit = sum(goldAssets.map((asset) => asset.profit));

  return {
    totalDynamicValue,
    totalDynamicProfit,
    totalDynamicProfitRate,
    fundValue,
    fundProfit,
    fundProfitRate: fundCost === 0 ? 0 : (fundProfit / fundCost) * 100,
    goldValue,
    goldProfit,
    goldProfitRate: goldCost === 0 ? 0 : (goldProfit / goldCost) * 100,
    dynamicAssetCount: dynamicAssets.length,
    updatedTodayCount: updatedTodayAssets.length,
    pendingUpdateCount: pendingUpdates.length,
    latestPriceUpdatedAt: latestUpdates[0]?.priceInfoUpdatedAt ?? null,
    themeSummaries: summarizeDynamicThemes(dynamicAssets, todayKey),
    updatedTodayAssets,
    latestUpdates,
    pendingUpdates,
    maturityReminders: calculated
      .filter((asset) => asset.type === "deposit" && (asset.daysToMaturity ?? 9999) <= 90)
      .sort((a, b) => (a.daysToMaturity ?? 9999) - (b.daysToMaturity ?? 9999)),
  };
}

export function summarizeDynamicLedger(
  assets: Asset[],
  priceUpdates: AssetPriceUpdatePoint[],
  now: Date = new Date(),
): DynamicLedgerSummary {
  const calculated = calculateAssets(assets, now);
  const dynamicAssets = calculated.filter((asset) => asset.type === "fund" || asset.type === "gold");
  const updatesByAsset = groupPriceUpdates(priceUpdates);
  const todayKey = formatDateKey(now);
  const ledgerAssets = dynamicAssets.map((asset) =>
    buildDynamicLedgerAsset(asset, updatesByAsset.get(asset.id) ?? [], todayKey),
  );
  const totalDynamicValue = sum(ledgerAssets.map((asset) => asset.currentValue));
  const totalDynamicCost = sum(ledgerAssets.map((asset) => asset.cost));
  const totalDynamicProfit = sum(ledgerAssets.map((asset) => asset.profit));
  const pricedAssets = ledgerAssets.filter((asset) => asset.dailyProfit !== null);
  const totalDailyProfit = pricedAssets.length ? sum(pricedAssets.map((asset) => asset.dailyProfit ?? 0)) : null;
  const totalDailyBase = sum(pricedAssets.map((asset) => asset.previousValue ?? 0));
  const pendingUpdates = [...ledgerAssets]
    .filter((asset) => !asset.updatedToday)
    .sort((a, b) => compareDateAsc(a.priceInfoUpdatedAt, b.priceInfoUpdatedAt));
  const latestUpdates = [...ledgerAssets].sort((a, b) =>
    compareDateDesc(a.priceInfoUpdatedAt, b.priceInfoUpdatedAt),
  );

  return {
    totalDynamicValue,
    totalDynamicProfit,
    totalDynamicProfitRate: totalDynamicCost === 0 ? 0 : (totalDynamicProfit / totalDynamicCost) * 100,
    totalDailyProfit,
    totalDailyProfitRate: totalDailyProfit === null ? null : totalDailyBase === 0 ? 0 : (totalDailyProfit / totalDailyBase) * 100,
    dynamicAssetCount: ledgerAssets.length,
    pricedAssetCount: pricedAssets.length,
    updatedTodayCount: ledgerAssets.filter((asset) => asset.updatedToday).length,
    pendingUpdateCount: pendingUpdates.length,
    latestPriceUpdatedAt: latestUpdates[0]?.priceInfoUpdatedAt ?? null,
    themeSummaries: summarizeLedgerThemes(ledgerAssets),
    pendingUpdates,
    maturityReminders: calculated
      .filter((asset) => asset.type === "deposit" && (asset.daysToMaturity ?? 9999) <= 90)
      .sort((a, b) => (a.daysToMaturity ?? 9999) - (b.daysToMaturity ?? 9999)),
  };
}

export function calculateSimpleInterest(principal: number, annualRate: number, days: number) {
  return principal * (annualRate / 100) * (days / 365);
}

export function calculateCompoundInterest(principal: number, annualRate: number, days: number) {
  return principal * (Math.pow(1 + annualRate / 100 / 365, days) - 1);
}

function calculateInterest(
  principal: number,
  annualRate: number,
  days: number,
  mode: "simple" | "compound",
) {
  if (mode === "compound") {
    return calculateCompoundInterest(principal, annualRate, days);
  }
  return calculateSimpleInterest(principal, annualRate, days);
}

function compareDateDesc(a?: string | null, b?: string | null) {
  const aTime = a ? new Date(a).getTime() : 0;
  const bTime = b ? new Date(b).getTime() : 0;
  return bTime - aTime;
}

function compareDateAsc(a?: string | null, b?: string | null) {
  const aTime = a ? new Date(a).getTime() : 0;
  const bTime = b ? new Date(b).getTime() : 0;
  return aTime - bTime;
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function summarizeDynamicThemes(dynamicAssets: CalculatedAsset[], todayKey: string): DynamicThemeSummary[] {
  const themeMap = new Map<
    DynamicThemeKey,
    DynamicThemeSummary & {
      totalCost: number;
    }
  >();

  for (const asset of dynamicAssets) {
    const theme = resolveDynamicTheme(asset);
    const current = themeMap.get(theme.key) ?? {
      key: theme.key,
      label: theme.label,
      assetCount: 0,
      totalValue: 0,
      totalProfit: 0,
      totalProfitRate: 0,
      updatedTodayCount: 0,
      latestPriceUpdatedAt: null,
      totalCost: 0,
    };

    current.assetCount += 1;
    current.totalValue += asset.currentValue;
    current.totalProfit += asset.profit;
    current.totalCost += asset.cost;
    if (isUpdatedToday(asset, todayKey)) {
      current.updatedTodayCount += 1;
    }
    if (compareDateDesc(asset.priceInfoUpdatedAt, current.latestPriceUpdatedAt) < 0) {
      current.latestPriceUpdatedAt = asset.priceInfoUpdatedAt ?? null;
    }
    themeMap.set(theme.key, current);
  }

  return Array.from(themeMap.values())
    .map((theme) => ({
      key: theme.key,
      label: theme.label,
      assetCount: theme.assetCount,
      totalValue: theme.totalValue,
      totalProfit: theme.totalProfit,
      totalProfitRate: theme.totalCost === 0 ? 0 : (theme.totalProfit / theme.totalCost) * 100,
      updatedTodayCount: theme.updatedTodayCount,
      latestPriceUpdatedAt: theme.latestPriceUpdatedAt,
    }))
    .sort((a, b) => b.totalValue - a.totalValue);
}

function summarizeLedgerThemes(ledgerAssets: DynamicLedgerAsset[]): DynamicLedgerThemeSummary[] {
  const themeMap = new Map<DynamicThemeKey, LedgerThemeAccumulator>();

  for (const theme of DYNAMIC_THEME_ORDER) {
    themeMap.set(theme.key, {
      key: theme.key,
      label: theme.label,
      assetCount: 0,
      pricedAssetCount: 0,
      updatedTodayCount: 0,
      pendingUpdateCount: 0,
      totalValue: 0,
      totalProfit: 0,
      totalProfitRate: 0,
      dailyProfit: null,
      dailyProfitRate: null,
      latestPriceUpdatedAt: null,
      assets: [],
      totalCost: 0,
      dailyBaseValue: 0,
      dailyProfitValue: 0,
    });
  }

  for (const asset of ledgerAssets) {
    const theme = themeMap.get(asset.themeKey);
    if (!theme) continue;

    theme.assetCount += 1;
    theme.totalValue += asset.currentValue;
    theme.totalProfit += asset.profit;
    theme.totalCost += asset.cost;
    theme.assets.push(asset);

    if (asset.dailyProfit !== null) {
      theme.pricedAssetCount += 1;
      theme.dailyProfitValue += asset.dailyProfit;
      theme.dailyBaseValue += asset.previousValue ?? 0;
    }
    if (asset.updatedToday) {
      theme.updatedTodayCount += 1;
    } else {
      theme.pendingUpdateCount += 1;
    }
    if (compareDateDesc(asset.priceInfoUpdatedAt, theme.latestPriceUpdatedAt) < 0) {
      theme.latestPriceUpdatedAt = asset.priceInfoUpdatedAt ?? null;
    }
  }

  return DYNAMIC_THEME_ORDER.map((themeOrder) => {
    const theme = themeMap.get(themeOrder.key);
    if (!theme) {
      return createEmptyLedgerTheme(themeOrder.key, themeOrder.label);
    }

    return {
      key: theme.key,
      label: theme.label,
      assetCount: theme.assetCount,
      pricedAssetCount: theme.pricedAssetCount,
      updatedTodayCount: theme.updatedTodayCount,
      pendingUpdateCount: theme.pendingUpdateCount,
      totalValue: theme.totalValue,
      totalProfit: theme.totalProfit,
      totalProfitRate: theme.totalCost === 0 ? 0 : (theme.totalProfit / theme.totalCost) * 100,
      dailyProfit: theme.pricedAssetCount ? theme.dailyProfitValue : null,
      dailyProfitRate: theme.pricedAssetCount
        ? theme.dailyBaseValue === 0
          ? 0
          : (theme.dailyProfitValue / theme.dailyBaseValue) * 100
        : null,
      latestPriceUpdatedAt: theme.latestPriceUpdatedAt,
      assets: theme.assets.sort((a, b) => b.currentValue - a.currentValue),
    };
  });
}

function buildDynamicLedgerAsset(
  asset: DynamicCalculatedAsset,
  priceUpdates: AssetPriceUpdatePoint[],
  todayKey: string,
): DynamicLedgerAsset {
  const theme = resolveDynamicTheme(asset);
  const currentPriceValue = asset.type === "fund" ? asset.currentNav : asset.currentGoldPrice;
  const currentPriceDate = asset.type === "fund" ? asset.navDate : asset.priceDate;
  const previous = findPreviousPriceUpdate(asset, priceUpdates, currentPriceDate);
  const previousPriceValue = previous?.priceValue ?? null;
  const previousValue = previousPriceValue === null ? null : calculateDynamicValueAtPrice(asset, previousPriceValue);
  const currentValueAtPrice = calculateDynamicValueAtPrice(asset, currentPriceValue);
  const dailyProfit = previousValue === null ? null : currentValueAtPrice - previousValue;
  const dailyProfitRate = dailyProfit === null || previousValue === null ? null : previousValue === 0 ? 0 : (dailyProfit / previousValue) * 100;

  return {
    ...asset,
    themeKey: theme.key,
    themeLabel: theme.label,
    currentPriceValue,
    currentPriceDate,
    previousPriceValue,
    previousPriceDate: previous?.priceDate ?? null,
    previousValue,
    dailyProfit,
    dailyProfitRate,
    updatedToday: isUpdatedToday(asset, todayKey),
  };
}

function findPreviousPriceUpdate(
  asset: DynamicCalculatedAsset,
  priceUpdates: AssetPriceUpdatePoint[],
  currentPriceDate: string,
) {
  return [...priceUpdates]
    .filter((update) => update.assetId === asset.id && update.assetType === asset.type && update.priceDate < currentPriceDate)
    .sort(comparePriceUpdateDesc)[0];
}

function calculateDynamicValueAtPrice(asset: DynamicCalculatedAsset, priceValue: number) {
  if (asset.type === "fund") {
    return asset.shares * priceValue;
  }
  if (asset.type === "gold") {
    return asset.grams * priceValue;
  }
  return 0;
}

function isDynamicCalculatedAsset(asset: CalculatedAsset): asset is DynamicCalculatedAsset {
  return asset.type === "fund" || asset.type === "gold";
}

function groupPriceUpdates(priceUpdates: AssetPriceUpdatePoint[]) {
  const updatesByAsset = new Map<string, AssetPriceUpdatePoint[]>();
  for (const update of priceUpdates) {
    const updates = updatesByAsset.get(update.assetId) ?? [];
    updates.push(update);
    updatesByAsset.set(update.assetId, updates);
  }
  return updatesByAsset;
}

function comparePriceUpdateDesc(a: AssetPriceUpdatePoint, b: AssetPriceUpdatePoint) {
  const dateDiff = b.priceDate.localeCompare(a.priceDate);
  if (dateDiff !== 0) return dateDiff;
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
}

function createEmptyLedgerTheme(key: DynamicThemeKey, label: string): DynamicLedgerThemeSummary {
  return {
    key,
    label,
    assetCount: 0,
    pricedAssetCount: 0,
    updatedTodayCount: 0,
    pendingUpdateCount: 0,
    totalValue: 0,
    totalProfit: 0,
    totalProfitRate: 0,
    dailyProfit: null,
    dailyProfitRate: null,
    latestPriceUpdatedAt: null,
    assets: [],
  };
}

function resolveDynamicTheme(asset: CalculatedAsset): { key: DynamicThemeKey; label: string } {
  if (asset.type === "gold") {
    return { key: "gold", label: "黄金" };
  }

  const name = asset.name.replace(/\s+/g, "").toLowerCase();
  if (
    name.includes("纳斯达克100") ||
    name.includes("纳指100") ||
    name.includes("nasdaq100") ||
    name.includes("nasdaq-100") ||
    name.includes("nas100") ||
    name.includes("qqq")
  ) {
    return { key: "nasdaq100", label: "纳斯达克100" };
  }

  return { key: "fund_other", label: "其他基金" };
}

type LedgerThemeAccumulator = DynamicLedgerThemeSummary & {
  totalCost: number;
  dailyBaseValue: number;
  dailyProfitValue: number;
};

type DynamicCalculatedAsset = CalculatedAsset & (FundAsset | GoldAsset);

const DYNAMIC_THEME_ORDER: Array<{ key: DynamicThemeKey; label: string }> = [
  { key: "nasdaq100", label: "纳斯达克100" },
  { key: "gold", label: "黄金" },
  { key: "fund_other", label: "其他基金" },
];

function isUpdatedToday(asset: CalculatedAsset, todayKey: string) {
  const updatedAt = asset.priceInfoUpdatedAt ?? asset.updatedAt;
  if (!updatedAt) return false;
  return formatDateKey(new Date(updatedAt)) === todayKey;
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
