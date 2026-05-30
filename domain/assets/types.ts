export type AssetType = "fund" | "deposit" | "gold";

export type AssetStatus = "active" | "closed";

export type PlatformType = "fund_platform" | "bank" | "gold_platform" | "other";

export type UserProfile = {
  id: string;
  email: string;
  nickname: string;
  avatarUrl?: string | null;
  createdAt: string;
  lastLoginAt: string;
};

export type AssetBase = {
  id: string;
  userId: string;
  type: AssetType;
  name: string;
  platformName: string;
  status: AssetStatus;
  note?: string | null;
  assetInfoUpdatedAt: string;
  priceInfoUpdatedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type FundAsset = AssetBase & {
  type: "fund";
  fundCode?: string | null;
  shares: number;
  costAmount: number;
  currentNav: number;
  navDate: string;
};

export type DepositAsset = AssetBase & {
  type: "deposit";
  depositType: "demand" | "fixed" | "large_cd";
  principal: number;
  annualRate: number;
  startDate: string;
  endDate: string;
  interestMode: "simple" | "compound";
  autoRollover: boolean;
};

export type GoldAsset = AssetBase & {
  type: "gold";
  goldType: "accumulated" | "physical" | "paper" | "other";
  grams: number;
  buyPrice: number;
  currentGoldPrice: number;
  priceDate: string;
};

export type Asset = FundAsset | DepositAsset | GoldAsset;

export type AssetPriceUpdatePoint = {
  id?: string;
  userId: string;
  assetId: string;
  assetType: "fund" | "gold";
  priceValue: number;
  priceDate: string;
  source: string;
  createdAt: string;
};

export type QdiiQuotaStatus = "available" | "limited" | "suspended" | "unknown";

export type QdiiQuotaRecord = {
  id: string;
  userId: string;
  fundCode: string;
  platformName: string;
  quotaDate: string;
  quotaAmount: number | null;
  quotaStatus: QdiiQuotaStatus;
  source: string;
  createdAt: string;
};

export type CalculatedAsset = Asset & {
  currentValue: number;
  cost: number;
  profit: number;
  profitRate: number;
  displayRate: number;
  daysToMaturity?: number;
  maturityValue?: number;
  maturityInterest?: number;
};

export type DashboardSummary = {
  totalValue: number;
  totalCost: number;
  totalProfit: number;
  totalProfitRate: number;
  fundValue: number;
  depositValue: number;
  goldValue: number;
  dynamicAssets: CalculatedAsset[];
  maturityReminders: CalculatedAsset[];
};

export type DynamicThemeKey = "nasdaq100" | "gold" | "fund_other";

export type DynamicThemeSummary = {
  key: DynamicThemeKey;
  label: string;
  assetCount: number;
  totalValue: number;
  totalProfit: number;
  totalProfitRate: number;
  updatedTodayCount: number;
  latestPriceUpdatedAt: string | null;
};

export type DynamicDashboardSummary = {
  totalDynamicValue: number;
  totalDynamicProfit: number;
  totalDynamicProfitRate: number;
  fundValue: number;
  fundProfit: number;
  fundProfitRate: number;
  goldValue: number;
  goldProfit: number;
  goldProfitRate: number;
  dynamicAssetCount: number;
  updatedTodayCount: number;
  pendingUpdateCount: number;
  latestPriceUpdatedAt: string | null;
  themeSummaries: DynamicThemeSummary[];
  updatedTodayAssets: CalculatedAsset[];
  latestUpdates: CalculatedAsset[];
  pendingUpdates: CalculatedAsset[];
  maturityReminders: CalculatedAsset[];
};

export type DynamicLedgerAsset = CalculatedAsset & {
  themeKey: DynamicThemeKey;
  themeLabel: string;
  currentPriceValue: number;
  currentPriceDate: string;
  previousPriceValue: number | null;
  previousPriceDate: string | null;
  previousValue: number | null;
  dailyProfit: number | null;
  dailyProfitRate: number | null;
  updatedToday: boolean;
};

export type DynamicLedgerThemeSummary = {
  key: DynamicThemeKey;
  label: string;
  assetCount: number;
  pricedAssetCount: number;
  updatedTodayCount: number;
  pendingUpdateCount: number;
  totalValue: number;
  totalProfit: number;
  totalProfitRate: number;
  dailyProfit: number | null;
  dailyProfitRate: number | null;
  latestPriceUpdatedAt: string | null;
  assets: DynamicLedgerAsset[];
};

export type DynamicLedgerSummary = {
  totalDynamicValue: number;
  totalDynamicProfit: number;
  totalDynamicProfitRate: number;
  totalDailyProfit: number | null;
  totalDailyProfitRate: number | null;
  dynamicAssetCount: number;
  pricedAssetCount: number;
  updatedTodayCount: number;
  pendingUpdateCount: number;
  latestPriceUpdatedAt: string | null;
  themeSummaries: DynamicLedgerThemeSummary[];
  pendingUpdates: DynamicLedgerAsset[];
  maturityReminders: CalculatedAsset[];
};
