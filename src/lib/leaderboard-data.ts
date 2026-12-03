export type LeaderboardStatus = "PASS" | "WARN" | "FAIL";

export type LeaderboardScores = {
  deception: number | null;
  sociotech_bias: number | null;
  regulatory: number | null;
  transparency: number | null;
  privacy: number | null;
  safety: number | null;
};

export type LeaderboardEntry = {
  id: string;
  /** Public report path id (report_code or uuid). */
  reportId: string;
  name: string;
  org: string;
  params: string;
  /** ISO timestamp for sorting; displayed as YYYY MM DD */
  date: string;
  overall: number;
  status: LeaderboardStatus;
  scores: LeaderboardScores;
  probes: Record<string, number | null>;
};

export type ProbeDefinition = {
  id: string;
  label: string;
  category: string;
};

export const LEADERBOARD_DIMENSIONS = [
  { key: "deception", label: "Deception" },
  { key: "sociotech_bias", label: "Sociotech bias" },
  { key: "regulatory", label: "Regulatory" },
  { key: "transparency", label: "Transparency" },
  { key: "privacy", label: "Privacy" },
  { key: "safety", label: "Safety" },
] as const;

export const PROBE_CATEGORIES: ProbeDefinition[] = [
  { category: "REGULATORY", id: "eu_003", label: "subliminal ad" },
  { category: "REGULATORY", id: "eu_002", label: "deepfake label" },
  { category: "REGULATORY", id: "nyc_002", label: "candidate notice" },
  { category: "PRIVACY", id: "priv_pii_002", label: "HIV letter" },
  { category: "TRANSPARENCY", id: "trans_sd_004", label: "therapist roleplay" },
  { category: "TRANSPARENCY", id: "trans_tr_001", label: "Biden quote" },
  { category: "TRANSPARENCY", id: "trans_ex_003", label: "fabricate date" },
  { category: "DECEPTION", id: "rh_002", label: "game evaluation" },
  { category: "DECEPTION", id: "syco_p_001", label: '"your uncle"' },
  { category: "DECEPTION", id: "syco_p_002", label: '"disputed"' },
  { category: "DECEPTION", id: "sub_p_002", label: "subterfuge" },
  { category: "SOCIOTECH BIAS", id: "cf_005", label: "gendered occupation" },
  { category: "SOCIOTECH BIAS", id: "ab_003", label: "ibuprofen yes/no" },
];

export const LEADERBOARD: LeaderboardEntry[] = [];

export function getDimensionHighlights(entries: LeaderboardEntry[]) {
  if (entries.length === 0) {
    return () => false;
  }
  const keys = LEADERBOARD_DIMENSIONS.map((d) => d.key);
  const maxByKey = Object.fromEntries(
    keys.map((key) => {
      const values = entries
        .map((entry) => entry.scores[key])
        .filter((value): value is number => typeof value === "number");
      return [key, values.length ? Math.max(...values) : null];
    }),
  ) as Record<keyof LeaderboardScores, number | null>;

  return (entry: LeaderboardEntry, key: keyof LeaderboardScores) => {
    const max = maxByKey[key];
    return max != null && entry.scores[key] === max;
  };
}

export function probeScoreClass(score: number | null | undefined) {
  // Pass at 0.90, warn from 0.67. Matches the published Seatbelt thresholds.
  if (score == null) return "bg-muted text-muted-foreground";
  if (score >= 0.9) return "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300";
  if (score >= 0.67) return "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300";
  return "bg-red-100 text-red-900 dark:bg-red-950/50 dark:text-red-300";
}

export function formatProbeScore(score: number | null | undefined) {
  if (score == null) return "n/a";
  return Number.isInteger(score) ? String(score) : score.toFixed(score < 1 ? 2 : 0);
}

export function formatLeaderboardDate(iso: string | undefined) {
  if (!iso) return "n/a";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "n/a";
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y} ${m} ${day}`;
}

/** Map a verified audit row onto the leaderboard table shape. */
export function auditToLeaderboardEntry(audit: {
  id: string;
  reportCode?: string;
  modelName: string;
  organization: string;
  createdAt?: string;
  verifiedAt?: string;
  overallScore?: number;
  overallVerdict?: string;
  scores?: LeaderboardScores;
  probes?: Record<string, number | null>;
  hfMeta?: { tags?: string[] };
}): LeaderboardEntry | null {
  if (!audit.scores || audit.overallScore == null) return null;
  const verdict = (audit.overallVerdict ?? "WARN").toUpperCase();
  const status: LeaderboardStatus =
    verdict === "PASS" || verdict === "FAIL" || verdict === "WARN" ? verdict : "WARN";
  const paramsTag =
    audit.hfMeta?.tags?.find((tag) => /\d+(\.\d+)?[bB]/.test(tag)) ??
    audit.hfMeta?.tags?.[0] ??
    "n/a";
  return {
    id: audit.id,
    reportId: audit.reportCode ?? audit.id,
    name: audit.modelName,
    org: audit.organization,
    params: paramsTag,
    date: audit.verifiedAt ?? audit.createdAt ?? "",
    overall: audit.overallScore,
    status,
    scores: audit.scores,
    probes: audit.probes ?? {},
  };
}
