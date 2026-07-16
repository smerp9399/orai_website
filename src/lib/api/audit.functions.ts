import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireUser } from "../auth.server";
import { auditRecordToInsert, rowToAuditRecord, type AuditRow } from "../audits";
import {
  auditReportPath,
  buildSeatbeltSnippet,
  parseHuggingFaceRepo,
  type AuditRecord,
} from "../seatbelt";
import { requireSupabaseServerClient } from "../supabase.server";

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

export const submitAudit = createServerFn({ method: "POST" })
  .inputValidator(submitAuditInput)
  .handler(async ({ data }) => {
    const user = await requireUser();
    const supabase = requireSupabaseServerClient();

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

    const status = hfRepo ? "queued" : "awaiting_runner";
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
      reportUrl: "",
    };
    record.reportUrl = auditReportPath(record.id);

    const { data: inserted, error } = await supabase
      .from("audits")
      .insert(auditRecordToInsert({ ...record, userId: user.id }))
      .select("*")
      .single();

    if (error || !inserted) {
      throw new Error(error?.message ?? "Could not save submission.");
    }

    return rowToAuditRecord(inserted as AuditRow);
  });

export const getAudit = createServerFn({ method: "GET" })
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }) => {
    const supabase = requireSupabaseServerClient();
    const { data: row, error } = await supabase
      .from("audits")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();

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
