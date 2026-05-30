import type { QdiiQuotaRecord, QdiiQuotaStatus } from "@/domain/assets/types";
import type { QdiiQuotaRecordInput } from "@/lib/validators/assets";
import { createSupabaseServerClient } from "@/server/db/supabase";

export async function listQdiiQuotaRecordsByDate(userId: string, quotaDate: string): Promise<QdiiQuotaRecord[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("qdii_quota_records")
    .select("*")
    .eq("user_id", userId)
    .eq("quota_date", quotaDate)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapQdiiQuotaRecord);
}

export async function upsertQdiiQuotaRecords(userId: string, inputs: QdiiQuotaRecordInput[]) {
  if (inputs.length === 0) return [];

  const supabase = await createSupabaseServerClient();
  const rows = inputs.map((input) => ({
    user_id: userId,
    fund_code: input.fundCode,
    platform_name: input.platformName,
    quota_date: input.quotaDate,
    quota_amount: input.quotaAmount,
    quota_status: input.quotaStatus,
    source: "manual",
  }));

  const { data, error } = await supabase
    .from("qdii_quota_records")
    .upsert(rows, { onConflict: "user_id,fund_code,platform_name,quota_date" })
    .select("*");

  if (error) throw error;
  return (data ?? []).map(mapQdiiQuotaRecord);
}

function mapQdiiQuotaRecord(row: Record<string, unknown>): QdiiQuotaRecord {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    fundCode: row.fund_code as string,
    platformName: row.platform_name as string,
    quotaDate: row.quota_date as string,
    quotaAmount: row.quota_amount === null ? null : Number(row.quota_amount),
    quotaStatus: row.quota_status as QdiiQuotaStatus,
    source: row.source as string,
    createdAt: row.created_at as string,
  };
}
