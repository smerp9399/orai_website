import type { AuditPhase, AuditRecord } from "./seatbelt";

export type AuditRow = {
  id: string;
  user_id: string;
  created_at: string;
  model_name: string;
  organization: string;
  task: string;
  source: AuditRecord["source"];
  hf_repo: string | null;
  s3_url: string | null;
  preset: string;
  visibility: AuditRecord["visibility"];
  status: AuditPhase;
  hf_meta: AuditRecord["hfMeta"] | null;
  seatbelt_command: string;
};

export function rowToAuditRecord(row: AuditRow): AuditRecord {
  return {
    id: row.id,
    userId: row.user_id,
    createdAt: row.created_at,
    modelName: row.model_name,
    organization: row.organization,
    task: row.task,
    source: row.source,
    hfRepo: row.hf_repo ?? undefined,
    s3Url: row.s3_url ?? undefined,
    preset: row.preset,
    visibility: row.visibility,
    status: row.status,
    hfMeta: row.hf_meta ?? undefined,
    seatbeltCommand: row.seatbelt_command,
    reportUrl: `/audit/${row.id}`,
  };
}

export function auditRecordToInsert(record: Omit<AuditRecord, "reportUrl"> & { userId: string }) {
  return {
    id: record.id,
    user_id: record.userId,
    created_at: record.createdAt,
    model_name: record.modelName,
    organization: record.organization,
    task: record.task,
    source: record.source,
    hf_repo: record.hfRepo ?? null,
    s3_url: record.s3Url ?? null,
    preset: record.preset,
    visibility: record.visibility,
    status: record.status,
    hf_meta: record.hfMeta ?? null,
    seatbelt_command: record.seatbeltCommand,
  };
}
