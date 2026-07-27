import type { SupabaseClient } from "@supabase/supabase-js";

import { CONTACT_EMAIL } from "./contact";

/** Free tier: max model audits per rolling 30 calendar-day window. */
export const FREE_TIER_AUDIT_LIMIT = 3;
export const FREE_TIER_WINDOW_DAYS = 30;

/** Soft cap shown for enterprise allowlisted accounts (effectively unlimited). */
export const ENTERPRISE_AUDIT_LIMIT = 10_000;

export type FreeTierUsage = {
  limit: number;
  used: number;
  remaining: number;
  windowDays: number;
  /** Inclusive UTC date (YYYY-MM-DD) when the oldest counted audit falls out of the window. */
  windowStartIso: string;
  plan: "free" | "enterprise";
};

/**
 * Comma-separated allowlist in `ENTERPRISE_EMAILS` (server env, case-insensitive).
 * Example: `mishi93999@gmail.com,other@orai.ai`
 */
export function isEnterpriseEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const allowlist = (process.env.ENTERPRISE_EMAILS ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return allowlist.includes(normalized);
}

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
  // Failed runner/dispatch attempts do not consume free-tier quota.
  const { count, error } = await supabase
    .from("audits")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", since)
    .neq("status", "failed");

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}

export async function getFreeTierUsageForUser(
  supabase: SupabaseClient,
  userId: string,
  options?: { email?: string | null; now?: Date },
): Promise<FreeTierUsage> {
  const now = options?.now ?? new Date();
  const enterprise = isEnterpriseEmail(options?.email);
  const used = await countAuditsInFreeTierWindow(supabase, userId, now);
  const windowStart = freeTierWindowStart(now);
  const limit = enterprise ? ENTERPRISE_AUDIT_LIMIT : FREE_TIER_AUDIT_LIMIT;
  return {
    limit,
    used,
    remaining: Math.max(0, limit - used),
    windowDays: FREE_TIER_WINDOW_DAYS,
    windowStartIso: windowStart.toISOString().slice(0, 10),
    plan: enterprise ? "enterprise" : "free",
  };
}

export async function assertFreeTierAllowsAudit(
  supabase: SupabaseClient,
  userId: string,
  options?: { email?: string | null; now?: Date },
) {
  const usage = await getFreeTierUsageForUser(supabase, userId, options);
  if (usage.plan === "enterprise") {
    return usage;
  }
  if (usage.used >= usage.limit) {
    throw new Error(freeTierLimitMessage(usage));
  }
  return usage;
}
