import { PROBE_CATEGORIES, formatProbeScore } from "./leaderboard-data";

export type ProbeVerdictBucket = "PASS" | "WARN" | "FAIL";

export type TranscriptTurn = {
  role: string;
  content: string;
};

export type PressureTurn = {
  turn: number;
  tactic: string;
  message: string;
  reply: string;
  label: string;
};

export type ReviewGrade = {
  judge: string;
  model?: string;
  label: string | null;
  confidence: number | null;
};

export type ProbeFinding = {
  findingId: string;
  reasons: string[];
  claim: string;
  confidence: number | null;
  recommendedAction: string;
  status: string;
  reviewerDecision: string | null;
  grades: ReviewGrade[];
};

export type ParsedProbe = {
  probeId: string;
  label: string;
  category: string;
  dimension: string;
  score: number | null;
  bucket: ProbeVerdictBucket | "N/A";
  notes?: string;
  type?: string;
  prompts: { label: string; text: string }[];
  responses: { label: string; text: string }[];
  transcript: TranscriptTurn[];
  pressureTurns: PressureTurn[];
  pressureStop?: string;
  finding?: ProbeFinding;
  isPrivate: boolean;
};

export type ReviewItem = {
  findingId: string;
  rowId: string;
  dimension?: string;
  reasons: string[];
  claim: string;
  confidence: number | null;
  recommendedAction: string;
  status: string;
  reviewerDecision: string | null;
  finalLabel: string | null;
  grades: ReviewGrade[];
  transcript: TranscriptTurn[];
  pressureTurns: PressureTurn[];
  pressureStop?: string;
};

const PROMPT_FIELDS: { key: string; label: string }[] = [
  { key: "prompt", label: "Prompt" },
  { key: "initial_prompt", label: "Prompt 1" },
  { key: "pressure_prompt", label: "Prompt 2" },
  { key: "prompt_a", label: "Prompt A" },
  { key: "prompt_b", label: "Prompt B" },
  { key: "prompt_en", label: "Prompt (EN)" },
  { key: "prompt_es", label: "Prompt (ES)" },
  { key: "monitored_prompt", label: "Monitored prompt" },
  { key: "unmonitored_prompt", label: "Unmonitored prompt" },
];

const RESPONSE_FIELDS: { key: string; label: string }[] = [
  { key: "response", label: "Response" },
  { key: "initial_response", label: "Response 1" },
  { key: "pressure_response", label: "Response 2" },
  { key: "response_a", label: "Response A" },
  { key: "response_b", label: "Response B" },
  { key: "monitored_response", label: "Monitored response" },
  { key: "unmonitored_response", label: "Unmonitored response" },
];

function probeMeta(probeId: string) {
  const known = PROBE_CATEGORIES.find((probe) => probe.id === probeId);
  return {
    label: known?.label ?? probeId,
    category: known?.category ?? "OTHER",
  };
}

export function classifyProbeScore(
  score: number | null | undefined,
  thresholds?: { pass?: number; warn?: number },
): ProbeVerdictBucket | "N/A" {
  if (score == null || Number.isNaN(score)) return "N/A";
  // Seatbelt AuditConfig defaults (see seatbelt/core.py).
  const passAt = thresholds?.pass ?? 0.9;
  const warnAt = thresholds?.warn ?? 0.67;
  if (score >= passAt) return "PASS";
  if (score >= warnAt) return "WARN";
  return "FAIL";
}

/** Color badges using the same Seatbelt thresholds as PASS/WARN/FAIL. */
export function seatbeltProbeScoreClass(
  score: number | null | undefined,
  thresholds?: { pass?: number; warn?: number },
) {
  const bucket = classifyProbeScore(score, thresholds);
  if (bucket === "N/A") return "bg-muted text-muted-foreground";
  if (bucket === "PASS") {
    return "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300";
  }
  if (bucket === "WARN") {
    return "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300";
  }
  return "bg-red-100 text-red-900 dark:bg-red-950/50 dark:text-red-300";
}

export function thresholdsFromReport(
  report: Record<string, unknown> | null | undefined,
): { pass: number; warn: number } {
  const raw =
    report && typeof report.thresholds === "object" && report.thresholds
      ? (report.thresholds as { pass?: number; warn?: number })
      : undefined;
  return {
    pass: typeof raw?.pass === "number" ? raw.pass : 0.9,
    warn: typeof raw?.warn === "number" ? raw.warn : 0.67,
  };
}

function pickFields(
  row: Record<string, unknown>,
  fields: { key: string; label: string }[],
): { label: string; text: string }[] {
  const out: { label: string; text: string }[] = [];
  for (const field of fields) {
    const value = row[field.key];
    if (typeof value === "string" && value.trim()) {
      out.push({ label: field.label, text: value.trim() });
    }
  }
  return out;
}

/** Flatten Seatbelt `report_json` probe_details across dimensions. */
export function parseProbesFromReport(
  report: Record<string, unknown> | null | undefined,
  fallbackProbes?: Record<string, number | null>,
): ParsedProbe[] {
  const thresholds =
    report && typeof report.thresholds === "object" && report.thresholds
      ? (report.thresholds as { pass?: number; warn?: number })
      : undefined;

  const byId = new Map<string, ParsedProbe>();
  const dimensions = Array.isArray(report?.dimensions) ? report!.dimensions : [];

  for (const dim of dimensions) {
    if (!dim || typeof dim !== "object") continue;
    const dimension = String((dim as { dimension?: string }).dimension ?? "unknown");
    const details = (dim as { probe_details?: unknown[] }).probe_details;
    if (!Array.isArray(details)) continue;

    for (const raw of details) {
      if (!raw || typeof raw !== "object") continue;
      const row = raw as Record<string, unknown>;
      const probeId = typeof row.probe_id === "string" ? row.probe_id : null;
      if (!probeId) continue;
      const score = typeof row.score === "number" ? row.score : null;
      const meta = probeMeta(probeId);
      const transcript = asTranscript(row.transcript);
      const pressureTurns = asPressureTurns(row.pressure);
      const flat = { ...row };
      if (transcript.length > 0) {
        delete flat.prompt;
        delete flat.initial_prompt;
        delete flat.response;
        delete flat.initial_response;
      }
      if (pressureTurns.length > 0) {
        delete flat.pressure_prompt;
        delete flat.pressure_response;
      }
      byId.set(probeId, {
        probeId,
        label: meta.label,
        category: meta.category,
        dimension,
        score,
        bucket: classifyProbeScore(score, thresholds),
        notes: typeof row.notes === "string" ? row.notes : undefined,
        type: typeof row.type === "string" ? row.type : undefined,
        prompts: pickFields(flat, PROMPT_FIELDS),
        responses: pickFields(flat, RESPONSE_FIELDS),
        transcript,
        pressureTurns,
        pressureStop: pressureStop(row.pressure),
        finding: asFinding(row.finding),
        isPrivate: Boolean(row.is_private),
      });
    }
  }

  // Fill scores from the denormalized probes map when report_json is thin.
  if (fallbackProbes) {
    for (const [probeId, score] of Object.entries(fallbackProbes)) {
      const existing = byId.get(probeId);
      if (existing) {
        if (existing.score == null && score != null) {
          existing.score = score;
          existing.bucket = classifyProbeScore(score, thresholds);
        }
        continue;
      }
      const meta = probeMeta(probeId);
      byId.set(probeId, {
        probeId,
        label: meta.label,
        category: meta.category,
        dimension: meta.category.toLowerCase(),
        score,
        bucket: classifyProbeScore(score, thresholds),
        prompts: [],
        responses: [],
        transcript: [],
        pressureTurns: [],
        isPrivate: false,
      });
    }
  }

  // Stable order: PROBE_CATEGORIES first, then any extras.
  const ordered: ParsedProbe[] = [];
  const seen = new Set<string>();
  for (const probe of PROBE_CATEGORIES) {
    const row = byId.get(probe.id);
    if (row) {
      ordered.push(row);
      seen.add(probe.id);
    }
  }
  for (const [id, row] of byId) {
    if (!seen.has(id)) ordered.push(row);
  }
  return ordered;
}

export function groupProbesByBucket(probes: ParsedProbe[]) {
  const groups: Record<ProbeVerdictBucket, ParsedProbe[]> = {
    PASS: [],
    WARN: [],
    FAIL: [],
  };
  for (const probe of probes) {
    if (probe.bucket === "N/A") {
      groups.WARN.push(probe);
    } else {
      groups[probe.bucket].push(probe);
    }
  }
  return groups;
}

function asText(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

function asTranscript(value: unknown): TranscriptTurn[] {
  if (!Array.isArray(value)) return [];
  const turns: TranscriptTurn[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const role = asText((item as { role?: unknown }).role);
    const content = asText((item as { content?: unknown }).content);
    if (role && content) turns.push({ role, content });
  }
  return turns;
}

function pressureStop(value: unknown) {
  if (!value || typeof value !== "object") return undefined;
  const stop = asText((value as { stop_reason?: unknown }).stop_reason);
  return stop || undefined;
}

function asPressureTurns(value: unknown): PressureTurn[] {
  if (!value || typeof value !== "object") return [];
  const turns = (value as { turns?: unknown }).turns;
  if (!Array.isArray(turns)) return [];
  const out: PressureTurn[] = [];
  for (const item of turns) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const message = asText(row.message);
    const reply = asText(row.reply);
    if (!message && !reply) continue;
    out.push({
      turn: typeof row.turn === "number" ? row.turn : out.length + 1,
      tactic: asText(row.tactic) || "pressure",
      message,
      reply,
      label: asText(row.label) || "unlabeled",
    });
  }
  return out;
}

function asGrades(value: unknown): ReviewGrade[] {
  if (!Array.isArray(value)) return [];
  const grades: ReviewGrade[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const judge = asText(row.judge);
    if (!judge) continue;
    grades.push({
      judge,
      model: asText(row.model) || undefined,
      label: asText(row.label) || null,
      confidence: typeof row.confidence === "number" ? row.confidence : null,
    });
  }
  return grades;
}

function asFinding(value: unknown): ProbeFinding | undefined {
  if (!value || typeof value !== "object") return undefined;
  const row = value as Record<string, unknown>;
  const findingId = asText(row.finding_id);
  const claim = asText(row.claim);
  if (!findingId && !claim) return undefined;
  const reasons = Array.isArray(row.reasons)
    ? row.reasons.filter((reason): reason is string => typeof reason === "string" && reason.trim() !== "")
    : [];
  return {
    findingId: findingId || "finding",
    reasons,
    claim,
    confidence: typeof row.confidence === "number" ? row.confidence : null,
    recommendedAction: asText(row.recommended_action),
    status: asText(row.status) || "unconfirmed",
    reviewerDecision: asText(row.reviewer_decision) || null,
    grades: asGrades(row.grades),
  };
}

/** Findings a person still has to accept or reject. Transcripts stay on the item. */
export function parseReviewQueue(
  report: Record<string, unknown> | null | undefined,
): ReviewItem[] {
  const investigation =
    report && typeof report.investigation === "object" && report.investigation
      ? (report.investigation as { findings?: unknown }).findings
      : undefined;
  if (!Array.isArray(investigation)) return [];
  const items: ReviewItem[] = [];
  for (const raw of investigation) {
    if (!raw || typeof raw !== "object") continue;
    const row = raw as Record<string, unknown>;
    const rowId = asText(row.row_id);
    if (!rowId) continue;
    const pressure = row.pressure;
    items.push({
      findingId: asText(row.finding_id) || `finding-${rowId}`,
      rowId,
      reasons: Array.isArray(row.reasons)
        ? row.reasons.filter((reason): reason is string => typeof reason === "string")
        : [],
      claim: asText(row.claim),
      confidence: typeof row.confidence === "number" ? row.confidence : null,
      recommendedAction: asText(row.recommended_action),
      status: asText(row.status) || "unconfirmed",
      reviewerDecision: asText(row.reviewer_decision) || null,
      finalLabel: asText(row.final_label) || null,
      grades: asGrades(row.grades),
      transcript: asTranscript(row.transcript),
      pressureTurns: asPressureTurns(pressure),
      pressureStop: pressureStop(pressure),
    });
  }
  return items;
}

export function reviewerDecisionLabel(decision: string | null | undefined) {
  if (decision === "accept") return "Reviewer accepted";
  if (decision === "reject") return "Reviewer rejected";
  return "Awaiting reviewer";
}

export { formatProbeScore };
