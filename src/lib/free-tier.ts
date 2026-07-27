import type { SupabaseClient } from "@supabase/supabase-js";

import { CONTACT_EMAIL } from "./contact";

/** Free tier: max model audits per rolling 30 calendar-day window. */
export const FREE_TIER_AUDIT_LIMIT = 3;
export const FREE_TIER_WINDOW_DAYS = 30;

export type FreeTierUsage = {
  limit: number;
  used: number;
  remaining: number;
  windowDays: number;
  /** Inclusive UTC date (YYYY-MM-DD) when the oldest counted audit falls out of the window. */
  windowStartIso: string;
};

/**
 * Start of the free-tier window: midnight UTC on the calendar day
 * `FREE_TIER_WINDOW_DAYS` before today.
 */
export function freeTierWindowStart(now = new Date()): Date {
  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  start.setUTCDate(start.getUTCDate() - FREE_TIER_WINDOW_DAYS);
  return start;
}

export function freeTierLimitMessage(usage?: Pick<FreeTierUsage, "limit" | "windowDays">) {
  const limit = usage?.limit ?? FREE_TIER_AUDIT_LIMIT;
  const days = usage?.windowDays ?? FREE_TIER_WINDOW_DAYS;
  return `Free tier allows ${limit} model audits every ${days} calendar days. Contact ${CONTACT_EMAIL} for Enterprise access.`;
}

export async function countAuditsInFreeTierWindow(
  supabase: SupabaseClient,
  userId: string,
  now = new Date(),
): Promise<number> {
  const since = freeTierWindowStart(now).toISOString();
  const { count, error } = await supabase
    .from("audits")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", since);

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}

export async function getFreeTierUsageForUser(
  supabase: SupabaseClient,
  userId: string,
  now = new Date(),
): Promise<FreeTierUsage> {
  const used = await countAuditsInFreeTierWindow(supabase, userId, now);
  const windowStart = freeTierWindowStart(now);
  return {
    limit: FREE_TIER_AUDIT_LIMIT,
    used,
    remaining: Math.max(0, FREE_TIER_AUDIT_LIMIT - used),
    windowDays: FREE_TIER_WINDOW_DAYS,
    windowStartIso: windowStart.toISOString().slice(0, 10),
  };
}

export async function assertFreeTierAllowsAudit(
  supabase: SupabaseClient,
  userId: string,
  now = new Date(),
) {
  const usage = await getFreeTierUsageForUser(supabase, userId, now);
  if (usage.used >= usage.limit) {
    throw new Error(freeTierLimitMessage(usage));
  }
  return usage;
}
