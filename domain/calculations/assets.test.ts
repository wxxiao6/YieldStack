import { describe, expect, it } from "vitest";
import type { Asset, AssetPriceUpdatePoint, DepositAsset, FundAsset, GoldAsset } from "@/domain/assets/types";
import {
  calculateAsset,
  calculateCompoundInterest,
  calculateDeposit,
  calculateFund,
  calculateGold,
  calculateSimpleInterest,
  summarizeDynamicDashboard,
  summarizeDynamicLedger,
  summarizeAssets,
} from "@/domain/calculations/assets";
import { daysBetween } from "@/lib/format/date";

const base = {
  userId: "user-1",
  status: "active" as const,
  assetInfoUpdatedAt: "2026-05-20T00:00:00.000Z",
  createdAt: "2026-05-01T00:00:00.000Z",
  updatedAt: "2026-05-20T00:00:00.000Z",
};

const fund: FundAsset = {
  ...base,
  id: "fund-1",
  type: "fund",
  name: "红利ETF",
  platformName: "支付宝",
  priceInfoUpdatedAt: "2026-05-28T00:00:00.000Z",
  shares: 1000,
  costAmount: 1000,
  currentNav: 1.2,
  navDate: "2026-05-28",
};

const deposit: DepositAsset = {
  ...base,
  id: "deposit-1",
  type: "deposit",
  name: "定期",
  platformName: "招商银行",
  priceInfoUpdatedAt: null,
  depositType: "fixed",
  principal: 10000,
  annualRate: 3.65,
  startDate: "2026-01-01",
  endDate: "2027-01-01",
  interestMode: "simple",
  autoRollover: false,
};

const gold: GoldAsset = {
  ...base,
  id: "gold-1",
  type: "gold",
  name: "积存金",
  platformName: "支付宝",
  priceInfoUpdatedAt: "2026-05-29T00:00:00.000Z",
  goldType: "accumulated",
  grams: 10,
  buyPrice: 500,
  currentGoldPrice: 560,
  priceDate: "2026-05-29",
};

const nasdaqFund: FundAsset = {
  ...base,
  id: "fund-2",
  type: "fund",
  name: "纳指100ETF联接",
  fundCode: "270042",
  platformName: "天天基金",
  priceInfoUpdatedAt: "2026-05-29T09:00:00.000Z",
  shares: 500,
  costAmount: 600,
  currentNav: 1.4,
  navDate: "2026-05-29",
};

const priceUpdates: AssetPriceUpdatePoint[] = [
  {
    id: "fund-prev",
    userId: "user-1",
    assetId: "fund-1",
    assetType: "fund",
    priceValue: 1.1,
    priceDate: "2026-05-27",
    source: "manual",
    createdAt: "2026-05-27T10:00:00.000Z",
  },
  {
    id: "fund-current",
    userId: "user-1",
    assetId: "fund-1",
    assetType: "fund",
    priceValue: 1.2,
    priceDate: "2026-05-28",
    source: "manual",
    createdAt: "2026-05-28T10:00:00.000Z",
  },
  {
    id: "gold-prev",
    userId: "user-1",
    assetId: "gold-1",
    assetType: "gold",
    priceValue: 550,
    priceDate: "2026-05-28",
    source: "manual",
    createdAt: "2026-05-28T10:00:00.000Z",
  },
  {
    id: "gold-current",
    userId: "user-1",
    assetId: "gold-1",
    assetType: "gold",
    priceValue: 560,
    priceDate: "2026-05-29",
    source: "manual",
    createdAt: "2026-05-29T10:00:00.000Z",
  },
  {
    id: "nasdaq-prev",
    userId: "user-1",
    assetId: "fund-2",
    assetType: "fund",
    priceValue: 1.3,
    priceDate: "2026-05-28",
    source: "manual",
    createdAt: "2026-05-28T10:00:00.000Z",
  },
  {
    id: "nasdaq-current",
    userId: "user-1",
    assetId: "fund-2",
    assetType: "fund",
    priceValue: 1.4,
    priceDate: "2026-05-29",
    source: "manual",
    createdAt: "2026-05-29T10:00:00.000Z",
  },
];

describe("asset calculations", () => {
  it("calculates fund current value and profit", () => {
    const result = calculateFund(fund);
    expect(result.currentValue).toBe(1200);
    expect(result.profit).toBe(200);
    expect(result.profitRate).toBe(20);
  });

  it("calculates deposit current and maturity interest", () => {
    const result = calculateDeposit(deposit, new Date("2026-07-01"));
    expect(result.profit).toBeCloseTo(calculateSimpleInterest(10000, 3.65, 181), 6);
    expect(result.maturityInterest).toBeCloseTo(365, 6);
    expect(result.daysToMaturity).toBe(184);
  });

  it("supports compound interest helper", () => {
    expect(calculateCompoundInterest(10000, 3.65, 365)).toBeGreaterThan(365);
  });

  it("calculates gold current value and profit", () => {
    const result = calculateGold(gold);
    expect(result.currentValue).toBe(5600);
    expect(result.cost).toBe(5000);
    expect(result.profitRate).toBe(12);
  });

  it("summarizes total assets and dynamic asset order", () => {
    const assets: Asset[] = [fund, deposit, gold];
    const summary = summarizeAssets(assets, new Date("2026-07-01"));
    expect(summary.totalValue).toBeGreaterThan(16800);
    expect(summary.fundValue).toBe(1200);
    expect(summary.goldValue).toBe(5600);
    expect(summary.dynamicAssets.map((asset) => asset.id)).toEqual(["gold-1", "fund-1"]);
  });

  it("calculates days between without mutating date inputs", () => {
    const start = new Date("2026-01-01T12:00:00.000Z");
    const end = new Date("2026-01-03T12:00:00.000Z");
    expect(daysBetween(start, end)).toBe(2);
    expect(start.getUTCHours()).toBe(12);
    expect(end.getUTCHours()).toBe(12);
    expect(calculateAsset(fund).currentValue).toBe(1200);
  });

  it("summarizes dynamic dashboard with fund and gold profit totals", () => {
    const summary = summarizeDynamicDashboard([fund, nasdaqFund, deposit, gold], new Date("2026-05-29T12:00:00.000Z"));

    expect(summary.dynamicAssetCount).toBe(3);
    expect(summary.updatedTodayCount).toBe(2);
    expect(summary.pendingUpdateCount).toBe(1);
    expect(summary.fundProfit).toBe(300);
    expect(summary.goldProfit).toBe(600);
    expect(summary.latestUpdates[0]?.id).toBe("fund-2");
  });

  it("calculates fund daily profit from previous price date", () => {
    const summary = summarizeDynamicLedger([fund], priceUpdates, new Date("2026-05-29T12:00:00.000Z"));
    const otherFunds = summary.themeSummaries.find((theme) => theme.key === "fund_other");

    expect(otherFunds?.dailyProfit).toBeCloseTo(100, 6);
    expect(otherFunds?.dailyProfitRate).toBeCloseTo(9.0909, 4);
  });

  it("calculates gold daily profit from previous price date", () => {
    const summary = summarizeDynamicLedger([gold], priceUpdates, new Date("2026-05-29T12:00:00.000Z"));
    const goldTheme = summary.themeSummaries.find((theme) => theme.key === "gold");

    expect(goldTheme?.dailyProfit).toBe(100);
    expect(goldTheme?.dailyProfitRate).toBeCloseTo((100 / 5500) * 100, 6);
  });

  it("keeps daily profit empty when previous price is missing", () => {
    const summary = summarizeDynamicLedger([fund], [], new Date("2026-05-29T12:00:00.000Z"));
    const otherFunds = summary.themeSummaries.find((theme) => theme.key === "fund_other");

    expect(otherFunds?.dailyProfit).toBeNull();
    expect(summary.totalDailyProfit).toBeNull();
  });

  it("groups nasdaq funds by detected investment theme", () => {
    const summary = summarizeDynamicLedger([fund, nasdaqFund, gold], priceUpdates, new Date("2026-05-29T12:00:00.000Z"));
    const nasdaq = summary.themeSummaries.find((theme) => theme.key === "nasdaq100");

    expect(nasdaq?.label).toBe("纳斯达克100");
    expect(nasdaq?.assetCount).toBe(1);
    expect(nasdaq?.dailyProfit).toBeCloseTo(50, 6);
    expect(summary.totalDailyProfit).toBeCloseTo(250, 6);
  });
});
