import type { AuditRecord } from "./seatbelt";

// In-memory store — fine for dev and single-instance previews.
// Production should swap this for Postgres, Vercel KV, or a Seatbelt worker queue.
const audits = new Map<string, AuditRecord>();

export function saveAudit(record: AuditRecord) {
  audits.set(record.id, record);
}

export function getAuditById(id: string) {
  return audits.get(id) ?? null;
}

export function updateAuditStatus(id: string, status: AuditRecord["status"]) {
  const record = audits.get(id);
  if (!record) return null;
  const updated = { ...record, status };
  audits.set(id, updated);
  return updated;
}
