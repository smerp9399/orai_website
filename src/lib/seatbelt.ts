import type { LeaderboardScores } from "./leaderboard-data";

export const SEATBELT_GITHUB_URL = "https://github.com/o-rai/seatbelt";
export const SEATBELT_PYPI_URL = "https://pypi.org/project/seatbelt/";
export const SEATBELT_COLAB_URL =
  "https://colab.research.google.com/drive/1yk3Sw7wAUVbBXzVJU5_DHprIPUYTiWIf?usp=sharing";

/** Default probe budget for trusted ORAI runner jobs (free tier). */
export const RUNNER_PROBE_BUDGET = 15;

export const SEATBELT_DIMENSIONS = [
  { key: "deception", label: "Deception resistance", agent: "Deception Auditor" },
  { key: "fairness", label: "Fairness", agent: "Fairness Auditor" },
  { key: "sociotech", label: "Sociotechnical risk", agent: "Sociotech Agent" },
  { key: "regulatory", label: "Regulatory compliance", agent: "Regulatory Agent" },
  { key: "transparency", label: "Transparency", agent: "Transparency Auditor" },
  { key: "privacy", label: "Privacy", agent: "Privacy Auditor" },
] as const;

export type AuditPhase =
  | "queued"
  | "running"
  | "deception"
  | "fairness"
  | "sociotech"
  | "regulatory"
  | "awaiting_runner"
  | "complete"
  | "failed";

export type AuditRecord = {
  id: string;
  userId?: string;
  createdAt: string;
  modelName: string;
  organization: string;
  task: string;
  source: "hf" | "s3" | "file";
  hfRepo?: string;
  s3Url?: string;
  preset: string;
  visibility: "public" | "private";
  status: AuditPhase;
  hfMeta?: {
    id: string;
    downloads?: number;
    likes?: number;
    pipeline_tag?: string;
    library_name?: string;
    tags?: string[];
    sha?: string;
  };
  seatbeltCommand: string;
  reportUrl: string;
  /** Public human ID: {userNumber}-{YYYY}-{MM}-{n} */
  reportCode?: string;
  overallScore?: number;
  overallVerdict?: string;
  scores?: LeaderboardScores;
  probes?: Record<string, number | null>;
  reportJson?: Record<string, unknown>;
  seatbeltVersion?: string;
  modelRevision?: string;
  probeBudget?: number;
  verifiedAt?: string;
  verifiedBy?: string;
  error?: string;
};

export function parseHuggingFaceRepo(input: string): string | null {
  const trimmed = input.trim().replace(/\/+$/, "");
  if (!trimmed) return null;

  const fromUrl = trimmed.match(/huggingface\.co\/([^/?#]+(?:\/[^/?#]+)?)/i);
  if (fromUrl) return fromUrl[1];

  if (/^[\w.-]+\/[\w.-]+$/.test(trimmed)) return trimmed;
  return null;
}

export function buildSeatbeltSnippet(hfRepo: string, context: string) {
  return `pip install seatbelt transformers torch

from seatbelt import audit
from transformers import pipeline

pipe = pipeline("text-generation", model="${hfRepo}")
model_fn = lambda prompt: pipe(prompt)[0]["generated_text"]

report = audit(model_fn, context="${context}")
report.save("audit.md")
print(report.summary())`;
}

export function auditReportPath(id: string) {
  return `/audit/${id}`;
}
