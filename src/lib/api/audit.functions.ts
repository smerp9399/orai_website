import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { getAuditById, saveAudit } from "../audit-store.server";
import {
  auditReportPath,
  buildSeatbeltSnippet,
  parseHuggingFaceRepo,
  type AuditRecord,
} from "../seatbelt";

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

function createAuditId() {
  return crypto.randomUUID().slice(0, 8);
}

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
    const id = createAuditId();
    let hfRepo: string | undefined;
    let hfMeta: AuditRecord["hfMeta"] = undefined;

    if (data.source === "hf") {
      const parsed = parseHuggingFaceRepo(data.hfRepo ?? "");
      if (!parsed) {
        throw new Error("Enter a valid Hugging Face repo like organization/model-name or a full huggingface.co URL.");
      }
      hfRepo = parsed;
      hfMeta = await fetchHuggingFaceMeta(parsed);
    }

    const record: AuditRecord = {
      id,
      createdAt: new Date().toISOString(),
      modelName: data.modelName,
      organization: data.organization,
      task: data.task,
      source: data.source,
      hfRepo,
      s3Url: data.s3Url,
      preset: data.preset,
      visibility: data.visibility,
      status: hfRepo ? "queued" : "awaiting_runner",
      hfMeta,
      seatbeltCommand: hfRepo ? buildSeatbeltSnippet(hfRepo, data.task) : "",
      reportUrl: auditReportPath(id),
    };

    saveAudit(record);
    return record;
  });

export const getAudit = createServerFn({ method: "GET" })
  .inputValidator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data }) => {
    return getAuditById(data.id);
  });
