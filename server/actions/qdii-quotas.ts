"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { qdiiQuotaRecordSchema } from "@/lib/validators/assets";
import { requireUser } from "@/server/auth/user";
import { upsertQdiiQuotaRecords } from "@/server/db/qdii-quotas";

export async function updateQdiiQuotasAction(formData: FormData) {
  const user = await requireUser();
  const quotaDate = String(formData.get("quotaDate") ?? "");
  const quotaKeys = formData.getAll("quotaKey").map(String).filter(Boolean);
  const inputs = quotaKeys.flatMap((key) => {
    const fundCode = String(formData.get(`fundCode:${key}`) ?? "");
    if (!fundCode) return [];

    return qdiiQuotaRecordSchema.parse({
      fundCode,
      platformName: formData.get(`platformName:${key}`),
      quotaDate,
      quotaAmount: formData.get(`quotaAmount:${key}`),
      quotaStatus: formData.get(`quotaStatus:${key}`),
    });
  });

  await upsertQdiiQuotaRecords(user.id, inputs);
  revalidatePath("/qdii-quota");
  redirect("/qdii-quota");
}
