import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireUser } from "../auth.server";
import { auditRecordToInsert, rowToAuditRecord, type AuditRow } from "../audits";
import { assertFreeTierAllowsAudit, getFreeTierUsageForUser } from "../free-tier";
import { dispatchSeatbeltRunner } from "../runner";
import {
  auditReportPath,
  buildSeatbeltSnippet,
  parseHuggingFaceRepo,
  RUNNER_PROBE_BUDGET,
  type AuditRecord,
} from "../seatbelt";
import { getSupabaseServiceClient, requireSupabaseServerClient } from "../supabase.server";

const submitAuditInput = z.object({
  modelName: z.string().min(1),
  organization: z.string().min(1),
  task: z.string().min(1),
  source: z.enum(["hf", "s3", "file"]),
  hfRepo: z.string().optional(),
  s3Url: z.string().optional(),
  preset: z.string().min(1),
  visibility: z.enum(["public", "private"]),
});

async function fetchHuggingFaceMeta(repoId: string) {
  const response = await fetch(`https://huggingface.co/api/models/${repoId}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Hugging Face model not found: ${repoId}`);
  }

  return (await response.json()) as AuditRecord["hfMeta"];
}

export const getFreeTierUsage = createServerFn({ method: "GET" }).handler(async () => {
  const user = await requireUser();
  const supabase = requireSupabaseServerClient();
  return getFreeTierUsageForUser(supabase, user.id, { email: user.email });
});

export const submitAudit = createServerFn({ method: "POST" })
  .inputValidator(submitAuditInput)
  .handler(async ({ data }) => {
    const user = await requireUser();
    const supabase = requireSupabaseServerClient();

    await assertFreeTierAllowsAudit(supabase, user.id, { email: user.email });

    let hfRepo: string | undefined;
    let hfMeta: AuditRecord["hfMeta"] = undefined;

    if (data.source === "hf") {
      const parsed = parseHuggingFaceRepo(data.hfRepo ?? "");
      if (!parsed) {
        throw new Error(
          "Enter a valid Hugging Face repo like organization/model-name or a full huggingface.co URL.",
        );
      }
      hfRepo = parsed;
      hfMeta = await fetchHuggingFaceMeta(parsed);
    }

    if (data.source === "s3" && !data.s3Url?.trim()) {
      throw new Error("Enter a valid S3 signed URL.");
    }

    if (data.visibility === "public" && data.source !== "hf") {
      throw new Error(
        "Public leaderboard submissions require a Hugging Face model pointer. Use private for S3/file.",
      );
    }

    // Only HF pointers are eligible for the trusted runner / leaderboard path.
    const status = hfRepo ? "queued" : "awaiting_runner";

    const { data: reportCode, error: codeError } = await supabase.rpc("allocate_report_code");
    if (codeError || typeof reportCode !== "string" || !reportCode) {
      throw new Error(codeError?.message ?? "Could not allocate report ID.");
    }

    const record: AuditRecord = {
      id: crypto.randomUUID(),
      userId: user.id,
      createdAt: new Date().toISOString(),
      modelName: data.modelName,
      organization: data.organization,
      task: data.task,
      source: data.source,
      hfRepo,
      s3Url: data.s3Url,
      preset: data.preset,
      visibility: data.visibility,
      status,
      hfMeta,
      seatbeltCommand: hfRepo ? buildSeatbeltSnippet(hfRepo, data.task) : "",
      reportCode,
      reportUrl: auditReportPath(reportCode),
      probeBudget: hfRepo ? RUNNER_PROBE_BUDGET : undefined,
      modelRevision: typeof hfMeta?.sha === "string" ? hfMeta.sha : undefined,
    };

    const { data: inserted, error } = await supabase
      .from("audits")
      .insert(auditRecordToInsert({ ...record, userId: user.id }))
      .select("*")
      .single();

    if (error || !inserted) {
      throw new Error(error?.message ?? "Could not save submission.");
    }

    if (hfRepo) {
      const dispatch = await dispatchSeatbeltRunner(inserted.id as string);
      if (!dispatch.dispatched) {
        const message = dispatch.status
          ? `GitHub Actions dispatch failed (HTTP ${dispatch.status}). Check GITHUB_DISPATCH_REPO and GITHUB_DISPATCH_TOKEN on Vercel — after a repo transfer the owner must match.`
          : "GitHub Actions dispatch skipped. Set GITHUB_DISPATCH_TOKEN and GITHUB_DISPATCH_REPO on Vercel.";
        const service = getSupabaseServiceClient();
        if (service) {
          // Mark failed so this attempt does not consume free-tier quota.
          await service
            .from("audits")
            .update({ status: "failed", error: message })
            .eq("id", inserted.id);
        }
        return {
          ...rowToAuditRecord(inserted as AuditRow),
          status: "failed",
          error: message,
        };
      }
    }

    return rowToAuditRecord(inserted as AuditRow);
  });

export const getAudit = createServerFn({ method: "GET" })
  .inputValidator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data }) => {
    const supabase = requireSupabaseServerClient();
    const key = data.id.trim();
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        key,
      );

    let query = supabase.from("audits").select("*");
    query = isUuid ? query.eq("id", key) : query.eq("report_code", key);

    const { data: row, error } = await query.maybeSingle();

    if (error) {
      throw new Error(error.message);
    }
    if (!row) return null;
    return rowToAuditRecord(row as AuditRow);
  });

export const listMyAudits = createServerFn({ method: "GET" }).handler(async () => {
  const user = await requireUser();
  const supabase = requireSupabaseServerClient();

  const { data, error } = await supabase
    .from("audits")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as AuditRow[] | null)?.map(rowToAuditRecord) ?? [];
});

export const listVerifiedLeaderboard = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = requireSupabaseServerClient();
  const { data, error } = await supabase
    .from("audits")
    .select("*")
    .eq("visibility", "public")
    .eq("status", "complete")
    .not("verified_at", "is", null)
    .order("overall_score", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(error.message);
  }

  return (data as AuditRow[] | null)?.map(rowToAuditRecord) ?? [];
});
