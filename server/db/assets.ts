import type { Asset, AssetPriceUpdatePoint, AssetType } from "@/domain/assets/types";
import type {
  DepositAssetEditInput,
  DepositAssetInput,
  FundAssetEditInput,
  FundAssetInput,
  GoldAssetEditInput,
  GoldAssetInput,
  PriceUpdateInput,
} from "@/lib/validators/assets";
import { createSupabaseServerClient } from "@/server/db/supabase";
import { lookupFundByCode } from "@/server/services/fund-lookup";

export async function listAssets(userId: string): Promise<Asset[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("assets")
    .select(
      "*, platforms(name), fund_assets(*), deposit_assets(*), gold_assets(*)",
    )
    .eq("user_id", userId)
    .eq("status", "active")
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapSupabaseAsset).filter(Boolean) as Asset[];
}

export async function listAssetPriceUpdates(userId: string): Promise<AssetPriceUpdatePoint[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("asset_price_updates")
    .select("*")
    .eq("user_id", userId)
    .order("price_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapSupabasePriceUpdate);
}

export async function getAsset(userId: string, assetId: string) {
  const assets = await listAssets(userId);
  return assets.find((asset) => asset.id === assetId) ?? null;
}

export async function createFundAsset(userId: string, input: FundAssetInput) {
  const now = timestamp();
  const fund = await lookupFundByCode(input.fundCode);
  const resolvedName = fund.fundName ?? input.fundCode;
  const resolvedNav = fund.nav ?? deriveInitialFundNav(input.shares, input.costAmount);
  const resolvedNavDate = fund.navDate ?? dateOnly(now);
  const asset: Asset = {
    id: makeAssetId("fund"),
    userId,
    type: "fund",
    name: resolvedName,
    fundCode: input.fundCode,
    platformName: input.platformName,
    status: "active",
    note: input.note || null,
    assetInfoUpdatedAt: now,
    priceInfoUpdatedAt: now,
    createdAt: now,
    updatedAt: now,
    shares: input.shares,
    costAmount: input.costAmount,
    currentNav: resolvedNav,
    navDate: resolvedNavDate,
  };

  const supabase = await createSupabaseServerClient();
  const platformId = await upsertPlatform(userId, input.platformName, "fund_platform");
  const { data, error } = await supabase
    .from("assets")
    .insert({
      user_id: userId,
      type: "fund",
      name: resolvedName,
      platform_id: platformId,
      status: "active",
      note: input.note || null,
      asset_info_updated_at: now,
      price_info_updated_at: now,
    })
    .select("id")
    .single();
  if (error) throw error;

  const assetId = data.id as string;
  const { error: fundError } = await supabase.from("fund_assets").insert({
    asset_id: assetId,
    fund_code: input.fundCode,
    shares: input.shares,
    cost_amount: input.costAmount,
    current_nav: resolvedNav,
    nav_date: resolvedNavDate,
  });
  if (fundError) throw fundError;

  await supabase.from("asset_price_updates").insert({
    user_id: userId,
    asset_id: assetId,
    asset_type: "fund",
    price_value: resolvedNav,
    price_date: resolvedNavDate,
    source: "manual",
  });

  return { ...asset, id: assetId };
}

export async function createDepositAsset(userId: string, input: DepositAssetInput) {
  const now = timestamp();
  const depositName = buildDepositName(input.platformName, input.depositType);
  const asset: Asset = {
    id: makeAssetId("deposit"),
    userId,
    type: "deposit",
    name: depositName,
    platformName: input.platformName,
    status: "active",
    note: input.note || null,
    assetInfoUpdatedAt: now,
    priceInfoUpdatedAt: null,
    createdAt: now,
    updatedAt: now,
    depositType: input.depositType,
    principal: input.principal,
    annualRate: input.annualRate,
    startDate: input.startDate,
    endDate: input.endDate,
    interestMode: input.interestMode,
    autoRollover: false,
  };

  const supabase = await createSupabaseServerClient();
  const platformId = await upsertPlatform(userId, input.platformName, "bank");
  const { data, error } = await supabase
    .from("assets")
    .insert({
      user_id: userId,
      type: "deposit",
      name: depositName,
      platform_id: platformId,
      status: "active",
      note: input.note || null,
      asset_info_updated_at: now,
      price_info_updated_at: null,
    })
    .select("id")
    .single();
  if (error) throw error;

  const assetId = data.id as string;
  const { error: depositError } = await supabase.from("deposit_assets").insert({
    asset_id: assetId,
    deposit_type: input.depositType,
    principal: input.principal,
    annual_rate: input.annualRate,
    start_date: input.startDate,
    end_date: input.endDate,
    interest_mode: input.interestMode,
    auto_rollover: false,
  });
  if (depositError) throw depositError;

  return { ...asset, id: assetId };
}

export async function createGoldAsset(userId: string, input: GoldAssetInput) {
  const now = timestamp();
  const asset: Asset = {
    id: makeAssetId("gold"),
    userId,
    type: "gold",
    name: input.name,
    platformName: input.platformName,
    status: "active",
    note: input.note || null,
    assetInfoUpdatedAt: now,
    priceInfoUpdatedAt: now,
    createdAt: now,
    updatedAt: now,
    goldType: input.goldType,
    grams: input.grams,
    buyPrice: input.buyPrice,
    currentGoldPrice: input.currentGoldPrice,
    priceDate: input.priceDate,
  };

  const supabase = await createSupabaseServerClient();
  const platformId = await upsertPlatform(userId, input.platformName, "gold_platform");
  const { data, error } = await supabase
    .from("assets")
    .insert({
      user_id: userId,
      type: "gold",
      name: input.name,
      platform_id: platformId,
      status: "active",
      note: input.note || null,
      asset_info_updated_at: now,
      price_info_updated_at: now,
    })
    .select("id")
    .single();
  if (error) throw error;

  const assetId = data.id as string;
  const { error: goldError } = await supabase.from("gold_assets").insert({
    asset_id: assetId,
    gold_type: input.goldType,
    grams: input.grams,
    buy_price: input.buyPrice,
    current_gold_price: input.currentGoldPrice,
    price_date: input.priceDate,
  });
  if (goldError) throw goldError;

  await supabase.from("asset_price_updates").insert({
    user_id: userId,
    asset_id: assetId,
    asset_type: "gold",
    price_value: input.currentGoldPrice,
    price_date: input.priceDate,
    source: "manual",
  });

  return { ...asset, id: assetId };
}

export async function updateAssetPrice(userId: string, input: PriceUpdateInput) {
  const asset = await getAsset(userId, input.assetId);
  if (!asset || asset.type === "deposit") return null;

  const now = timestamp();
  const updated =
    asset.type === "fund"
      ? {
          ...asset,
          currentNav: input.priceValue,
          navDate: input.priceDate,
          priceInfoUpdatedAt: now,
          updatedAt: now,
        }
      : {
          ...asset,
          currentGoldPrice: input.priceValue,
          priceDate: input.priceDate,
          priceInfoUpdatedAt: now,
          updatedAt: now,
        };

  const supabase = await createSupabaseServerClient();
  await supabase
    .from("assets")
    .update({ price_info_updated_at: now, updated_at: now })
    .eq("id", asset.id)
    .eq("user_id", userId);

  if (asset.type === "fund") {
    await supabase
      .from("fund_assets")
      .update({ current_nav: input.priceValue, nav_date: input.priceDate })
      .eq("asset_id", asset.id);
  } else {
    await supabase
      .from("gold_assets")
      .update({ current_gold_price: input.priceValue, price_date: input.priceDate })
      .eq("asset_id", asset.id);
  }

  await supabase.from("asset_price_updates").insert({
    user_id: userId,
    asset_id: asset.id,
    asset_type: asset.type,
    price_value: input.priceValue,
    price_date: input.priceDate,
    source: "manual",
  });

  return updated;
}

export async function updateFundAsset(userId: string, input: FundAssetEditInput) {
  const asset = await getAsset(userId, input.assetId);
  if (!asset || asset.type !== "fund") return null;

  const now = timestamp();
  const updated: Asset = {
    ...asset,
    name: input.name,
    fundCode: normalizeOptionalFundCode(input.fundCode),
    platformName: input.platformName,
    note: input.note || null,
    shares: input.shares,
    costAmount: input.costAmount,
    assetInfoUpdatedAt: now,
    updatedAt: now,
  };

  const supabase = await createSupabaseServerClient();
  const platformId = await upsertPlatform(userId, input.platformName, "fund_platform");
  await supabase
    .from("assets")
    .update({
      name: input.name,
      platform_id: platformId,
      note: input.note || null,
      asset_info_updated_at: now,
      updated_at: now,
    })
    .eq("id", asset.id)
    .eq("user_id", userId);
  await supabase
    .from("fund_assets")
    .update({
      fund_code: normalizeOptionalFundCode(input.fundCode),
      shares: input.shares,
      cost_amount: input.costAmount,
    })
    .eq("asset_id", asset.id);

  return updated;
}

export async function updateDepositAsset(userId: string, input: DepositAssetEditInput) {
  const asset = await getAsset(userId, input.assetId);
  if (!asset || asset.type !== "deposit") return null;

  const now = timestamp();
  const updated: Asset = {
    ...asset,
    name: input.name,
    platformName: input.platformName,
    note: input.note || null,
    depositType: input.depositType,
    principal: input.principal,
    annualRate: input.annualRate,
    startDate: input.startDate,
    endDate: input.endDate,
    interestMode: input.interestMode,
    autoRollover: input.autoRollover,
    assetInfoUpdatedAt: now,
    updatedAt: now,
  };

  const supabase = await createSupabaseServerClient();
  const platformId = await upsertPlatform(userId, input.platformName, "bank");
  await supabase
    .from("assets")
    .update({
      name: input.name,
      platform_id: platformId,
      note: input.note || null,
      asset_info_updated_at: now,
      updated_at: now,
    })
    .eq("id", asset.id)
    .eq("user_id", userId);
  await supabase
    .from("deposit_assets")
    .update({
      deposit_type: input.depositType,
      principal: input.principal,
      annual_rate: input.annualRate,
      start_date: input.startDate,
      end_date: input.endDate,
      interest_mode: input.interestMode,
      auto_rollover: input.autoRollover,
    })
    .eq("asset_id", asset.id);

  return updated;
}

export async function updateGoldAsset(userId: string, input: GoldAssetEditInput) {
  const asset = await getAsset(userId, input.assetId);
  if (!asset || asset.type !== "gold") return null;

  const now = timestamp();
  const updated: Asset = {
    ...asset,
    name: input.name,
    platformName: input.platformName,
    note: input.note || null,
    goldType: input.goldType,
    grams: input.grams,
    buyPrice: input.buyPrice,
    assetInfoUpdatedAt: now,
    updatedAt: now,
  };

  const supabase = await createSupabaseServerClient();
  const platformId = await upsertPlatform(userId, input.platformName, "gold_platform");
  await supabase
    .from("assets")
    .update({
      name: input.name,
      platform_id: platformId,
      note: input.note || null,
      asset_info_updated_at: now,
      updated_at: now,
    })
    .eq("id", asset.id)
    .eq("user_id", userId);
  await supabase
    .from("gold_assets")
    .update({ gold_type: input.goldType, grams: input.grams, buy_price: input.buyPrice })
    .eq("asset_id", asset.id);

  return updated;
}

export async function deleteAsset(userId: string, assetId: string) {
  const supabase = await createSupabaseServerClient();
  await supabase.from("assets").delete().eq("id", assetId).eq("user_id", userId);
}

export async function clearAssets(userId: string) {
  const supabase = await createSupabaseServerClient();
  await supabase.from("assets").delete().eq("user_id", userId);
}

async function upsertPlatform(userId: string, name: string, type: string) {
  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("platforms")
    .select("id")
    .eq("user_id", userId)
    .eq("name", name)
    .maybeSingle();

  if (existing?.id) return existing.id as string;

  const { data, error } = await supabase
    .from("platforms")
    .insert({ user_id: userId, name, type })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

function mapSupabaseAsset(row: Record<string, unknown>): Asset | null {
  const type = row.type as AssetType;
  const platform = row.platforms as { name?: string } | null;
  const base = {
    id: row.id as string,
    userId: row.user_id as string,
    type,
    name: row.name as string,
    platformName: platform?.name ?? "未命名平台",
    status: row.status as "active",
    note: row.note as string | null,
    assetInfoUpdatedAt: row.asset_info_updated_at as string,
    priceInfoUpdatedAt: row.price_info_updated_at as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };

  if (type === "fund") {
    const fund = first(row.fund_assets);
    if (!fund) return null;
    return {
      ...base,
      type: "fund",
      shares: Number(fund.shares),
      fundCode: (fund.fund_code as string | null) ?? null,
      costAmount: Number(fund.cost_amount),
      currentNav: Number(fund.current_nav),
      navDate: fund.nav_date as string,
    };
  }

  if (type === "deposit") {
    const deposit = first(row.deposit_assets);
    if (!deposit) return null;
    return {
      ...base,
      type: "deposit",
      depositType: deposit.deposit_type as "demand" | "fixed" | "large_cd",
      principal: Number(deposit.principal),
      annualRate: Number(deposit.annual_rate),
      startDate: deposit.start_date as string,
      endDate: deposit.end_date as string,
      interestMode: deposit.interest_mode as "simple" | "compound",
      autoRollover: Boolean(deposit.auto_rollover),
    };
  }

  const gold = first(row.gold_assets);
  if (!gold) return null;
  return {
    ...base,
    type: "gold",
    goldType: gold.gold_type as "accumulated" | "physical" | "paper" | "other",
    grams: Number(gold.grams),
    buyPrice: Number(gold.buy_price),
    currentGoldPrice: Number(gold.current_gold_price),
    priceDate: gold.price_date as string,
  };
}

function mapSupabasePriceUpdate(row: Record<string, unknown>): AssetPriceUpdatePoint {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    assetId: row.asset_id as string,
    assetType: row.asset_type as "fund" | "gold",
    priceValue: Number(row.price_value),
    priceDate: row.price_date as string,
    source: row.source as string,
    createdAt: row.created_at as string,
  };
}

function normalizeOptionalFundCode(fundCode: string | null | undefined) {
  const value = fundCode?.trim();
  return value ? value : null;
}

function first(value: unknown): Record<string, unknown> | null {
  if (Array.isArray(value)) return (value[0] as Record<string, unknown>) ?? null;
  return (value as Record<string, unknown>) ?? null;
}

function deriveInitialFundNav(shares: number, costAmount: number) {
  if (shares > 0) {
    return Number((costAmount / shares).toFixed(6));
  }
  return 1;
}

function dateOnly(value: string) {
  return value.slice(0, 10);
}

function buildDepositName(platformName: string, depositType: DepositAssetInput["depositType"]) {
  if (depositType === "demand") return `${platformName}活期存款`;
  if (depositType === "large_cd") return `${platformName}大额存单`;
  return `${platformName}定期存款`;
}

function makeAssetId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function timestamp() {
  return new Date().toISOString();
}
