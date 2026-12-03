import { presentAuditScore } from "./rai-score";
import type { LeaderboardScores } from "./leaderboard-data";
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
  report_code?: string | null;
  overall_score?: number | null;
  overall_verdict?: string | null;
  scores?: LeaderboardScores | null;
  probes?: Record<string, number | null> | null;
  report_json?: Record<string, unknown> | null;
  seatbelt_version?: string | null;
  model_revision?: string | null;
  probe_budget?: number | null;
  verified_at?: string | null;
  verified_by?: string | null;
  claimed_at?: string | null;
  claimed_by?: string | null;
  error?: string | null;
};

export function rowToAuditRecord(row: AuditRow): AuditRecord {
  const presented = presentAuditScore({
    report: row.report_json,
    scores: (row.scores as Record<string, unknown> | null) ?? null,
    overall: row.overall_score,
    verdict: row.overall_verdict,
  });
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
    reportCode: row.report_code ?? undefined,
    reportUrl: `/audit/${row.report_code ?? row.id}`,
    overallScore: presented.overall ?? undefined,
    overallVerdict: presented.verdict ?? undefined,
    scores: presented.scores,
    probes: row.probes ?? undefined,
    reportJson: row.report_json ?? undefined,
    seatbeltVersion: row.seatbelt_version ?? undefined,
    modelRevision: row.model_revision ?? undefined,
    probeBudget: row.probe_budget ?? undefined,
    verifiedAt: row.verified_at ?? undefined,
    verifiedBy: row.verified_by ?? undefined,
    error: row.error ?? undefined,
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
    report_code: record.reportCode ?? null,
    probe_budget: record.probeBudget ?? null,
    model_revision: record.modelRevision ?? null,
  };
}
