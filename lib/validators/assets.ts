import { z } from "zod";

const positiveNumber = z.coerce.number().finite().nonnegative();
const fundCodeSchema = z.string().trim().regex(/^\d{6}$/, "请输入6位基金代码");

export const fundAssetSchema = z.object({
  fundCode: fundCodeSchema,
  platformName: z.string().min(1, "请输入平台"),
  note: z.string().optional(),
  shares: positiveNumber,
  costAmount: positiveNumber,
});

export const depositAssetSchema = z.object({
  platformName: z.string().min(1, "请输入银行或平台"),
  note: z.string().optional(),
  depositType: z.enum(["demand", "fixed", "large_cd"]),
  principal: positiveNumber,
  annualRate: positiveNumber,
  startDate: z.string().min(1, "请选择起息日"),
  endDate: z.string().min(1, "请选择到期日"),
  interestMode: z.enum(["simple", "compound"]).default("simple"),
});

export const goldAssetSchema = z.object({
  name: z.string().min(1, "请输入黄金名称"),
  platformName: z.string().min(1, "请输入平台"),
  note: z.string().optional(),
  goldType: z.enum(["accumulated", "physical", "paper", "other"]),
  grams: positiveNumber,
  buyPrice: positiveNumber,
  currentGoldPrice: positiveNumber,
  priceDate: z.string().min(1, "请选择价格日期"),
});

export const priceUpdateSchema = z.object({
  assetId: z.string().min(1),
  priceValue: positiveNumber,
  priceDate: z.string().min(1),
});

export const qdiiQuotaStatusSchema = z.enum(["available", "limited", "suspended", "unknown"]);

export const qdiiQuotaRecordSchema = z.object({
  fundCode: fundCodeSchema,
  platformName: z.string().min(1, "请输入平台"),
  quotaDate: z.string().min(1, "请选择额度日期"),
  quotaAmount: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : value),
    z.coerce.number().finite().nonnegative().nullable(),
  ),
  quotaStatus: qdiiQuotaStatusSchema,
});

export const baseAssetEditSchema = z.object({
  assetId: z.string().min(1),
  name: z.string().min(1, "请输入资产名称"),
  platformName: z.string().min(1, "请输入平台"),
  note: z.string().optional(),
});

export const fundAssetEditSchema = baseAssetEditSchema.extend({
  fundCode: fundCodeSchema.nullish().or(z.literal("")),
  shares: positiveNumber,
  costAmount: positiveNumber,
});

export const depositAssetEditSchema = baseAssetEditSchema.extend({
  depositType: z.enum(["demand", "fixed", "large_cd"]),
  principal: positiveNumber,
  annualRate: positiveNumber,
  startDate: z.string().min(1, "请选择起息日"),
  endDate: z.string().min(1, "请选择到期日"),
  interestMode: z.enum(["simple", "compound"]).default("simple"),
  autoRollover: z.coerce.boolean().default(false),
});

export const goldAssetEditSchema = baseAssetEditSchema.extend({
  goldType: z.enum(["accumulated", "physical", "paper", "other"]),
  grams: positiveNumber,
  buyPrice: positiveNumber,
});

export type FundAssetInput = z.infer<typeof fundAssetSchema>;
export type DepositAssetInput = z.infer<typeof depositAssetSchema>;
export type GoldAssetInput = z.infer<typeof goldAssetSchema>;
export type PriceUpdateInput = z.infer<typeof priceUpdateSchema>;
export type QdiiQuotaRecordInput = z.infer<typeof qdiiQuotaRecordSchema>;
export type FundAssetEditInput = z.infer<typeof fundAssetEditSchema>;
export type DepositAssetEditInput = z.infer<typeof depositAssetEditSchema>;
export type GoldAssetEditInput = z.infer<typeof goldAssetEditSchema>;
