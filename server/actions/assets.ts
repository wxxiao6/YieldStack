"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  depositAssetSchema,
  depositAssetEditSchema,
  fundAssetSchema,
  fundAssetEditSchema,
  goldAssetSchema,
  goldAssetEditSchema,
  priceUpdateSchema,
} from "@/lib/validators/assets";
import { requireUser } from "@/server/auth/user";
import {
  createDepositAsset,
  createFundAsset,
  createGoldAsset,
  deleteAsset,
  updateDepositAsset,
  updateAssetPrice,
  updateFundAsset,
  updateGoldAsset,
} from "@/server/db/assets";

export async function createFundAssetAction(formData: FormData) {
  const user = await requireUser();
  const input = fundAssetSchema.parse(Object.fromEntries(formData));
  await createFundAsset(user.id, input);
  revalidateAll();
  redirect("/assets");
}

export async function createDepositAssetAction(formData: FormData) {
  const user = await requireUser();
  const input = depositAssetSchema.parse(Object.fromEntries(formData));
  await createDepositAsset(user.id, input);
  revalidateAll();
  redirect("/assets");
}

export async function createGoldAssetAction(formData: FormData) {
  const user = await requireUser();
  const input = goldAssetSchema.parse(Object.fromEntries(formData));
  await createGoldAsset(user.id, input);
  revalidateAll();
  redirect("/assets");
}

export async function updatePriceAction(formData: FormData) {
  const user = await requireUser();
  const input = priceUpdateSchema.parse(Object.fromEntries(formData));
  await updateAssetPrice(user.id, input);
  revalidateAll();
  redirect("/");
}

export async function updatePricesAction(formData: FormData) {
  const user = await requireUser();
  const assetIds = formData.getAll("assetId").map(String).filter(Boolean);

  for (const assetId of assetIds) {
    const input = priceUpdateSchema.parse({
      assetId,
      priceValue: formData.get(`priceValue:${assetId}`),
      priceDate: formData.get(`priceDate:${assetId}`),
    });
    await updateAssetPrice(user.id, input);
  }

  revalidateAll();
  redirect("/");
}

export async function updateFundAssetAction(formData: FormData) {
  const user = await requireUser();
  const input = fundAssetEditSchema.parse(Object.fromEntries(formData));
  await updateFundAsset(user.id, input);
  revalidateAll();
  redirect(`/assets/${input.assetId}`);
}

export async function updateDepositAssetAction(formData: FormData) {
  const user = await requireUser();
  const input = depositAssetEditSchema.parse({
    ...Object.fromEntries(formData),
    autoRollover: formData.get("autoRollover") === "on",
  });
  await updateDepositAsset(user.id, input);
  revalidateAll();
  redirect(`/assets/${input.assetId}`);
}

export async function updateGoldAssetAction(formData: FormData) {
  const user = await requireUser();
  const input = goldAssetEditSchema.parse(Object.fromEntries(formData));
  await updateGoldAsset(user.id, input);
  revalidateAll();
  redirect(`/assets/${input.assetId}`);
}

export async function deleteAssetAction(formData: FormData) {
  const user = await requireUser();
  const assetId = String(formData.get("assetId") ?? "");
  if (assetId) {
    await deleteAsset(user.id, assetId);
  }
  revalidateAll();
  redirect("/assets");
}

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/assets");
  revalidatePath("/assets/themes/nasdaq100");
  revalidatePath("/assets/themes/gold");
  revalidatePath("/assets/themes/fund_other");
  revalidatePath("/dynamic-assets");
  revalidatePath("/price-update");
  revalidatePath("/qdii-quota");
  revalidatePath("/stats");
  revalidatePath("/settings");
}
