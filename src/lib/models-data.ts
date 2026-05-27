export type Grade = "A" | "B" | "C" | "D";

export type ModelEntry = {
  id: string;
  name: string;
  org: string;
  task: string;
  params: string;
  grade: Grade;
  score: number;
  scores: {
    safety: number;
    fairness: number;
    robustness: number;
    transparency: number;
    privacy: number;
  };
  audited: string;
  downloads: number;
  verified?: boolean;
};

export const MODELS: ModelEntry[] = [
  {
    id: "atlas-7b-instruct",
    name: "Atlas-7B-Instruct",
    org: "northstar-labs",
    task: "Text generation",
    params: "7.2B",
    grade: "A",
    score: 92,
    scores: { safety: 94, fairness: 89, robustness: 91, transparency: 96, privacy: 90 },
    audited: "2026-05-12",
    downloads: 2_140_000,
    verified: true,
  },
  {
    id: "luma-vision-v3",
    name: "Luma-Vision-v3",
    org: "lumalabs",
    task: "Image classification",
    params: "1.4B",
    grade: "A",
    score: 88,
    scores: { safety: 90, fairness: 85, robustness: 87, transparency: 92, privacy: 86 },
    audited: "2026-05-08",
    downloads: 980_400,
    verified: true,
  },
  {
    id: "mercury-coder-13b",
    name: "Mercury-Coder-13B",
    org: "deepforge",
    task: "Code generation",
    params: "13B",
    grade: "B",
    score: 81,
    scores: { safety: 84, fairness: 78, robustness: 82, transparency: 88, privacy: 73 },
    audited: "2026-05-19",
    downloads: 612_800,
  },
  {
    id: "sigma-credit-risk",
    name: "Sigma-CreditRisk",
    org: "finlytics",
    task: "Tabular · finance",
    params: "240M",
    grade: "C",
    score: 67,
    scores: { safety: 72, fairness: 54, robustness: 71, transparency: 70, privacy: 68 },
    audited: "2026-05-22",
    downloads: 41_200,
  },
  {
    id: "halo-chat-mini",
    name: "Halo-Chat-Mini",
    org: "halo-ai",
    task: "Text generation",
    params: "1.1B",
    grade: "B",
    score: 78,
    scores: { safety: 81, fairness: 76, robustness: 74, transparency: 83, privacy: 76 },
    audited: "2026-05-15",
    downloads: 318_900,
  },
  {
    id: "derma-screen-v2",
    name: "DermaScreen-v2",
    org: "medivision",
    task: "Medical imaging",
    params: "420M",
    grade: "C",
    score: 64,
    scores: { safety: 70, fairness: 52, robustness: 68, transparency: 66, privacy: 64 },
    audited: "2026-05-02",
    downloads: 28_400,
  },
  {
    id: "polaris-rec-xl",
    name: "Polaris-Rec-XL",
    org: "streamio",
    task: "Recommendation",
    params: "3.2B",
    grade: "B",
    score: 76,
    scores: { safety: 78, fairness: 70, robustness: 79, transparency: 81, privacy: 72 },
    audited: "2026-04-28",
    downloads: 142_700,
    verified: true,
  },
  {
    id: "echo-asr-pro",
    name: "Echo-ASR-Pro",
    org: "wavecraft",
    task: "Speech recognition",
    params: "1.8B",
    grade: "A",
    score: 86,
    scores: { safety: 88, fairness: 82, robustness: 89, transparency: 87, privacy: 84 },
    audited: "2026-05-20",
    downloads: 256_300,
  },
  {
    id: "raven-hire-screener",
    name: "Raven-HireScreener",
    org: "talentq",
    task: "Tabular · HR",
    params: "180M",
    grade: "D",
    score: 48,
    scores: { safety: 58, fairness: 32, robustness: 56, transparency: 50, privacy: 44 },
    audited: "2026-05-10",
    downloads: 9_800,
  },
  {
    id: "verdant-leaf-id",
    name: "Verdant-LeafID",
    org: "agritech-open",
    task: "Image classification",
    params: "86M",
    grade: "A",
    score: 90,
    scores: { safety: 95, fairness: 88, robustness: 90, transparency: 94, privacy: 92 },
    audited: "2026-05-21",
    downloads: 73_400,
    verified: true,
  },
];

export const GRADE_LABEL: Record<Grade, string> = {
  A: "Trusted",
  B: "Acceptable",
  C: "Caution",
  D: "High risk",
};

export const DIMENSIONS = [
  { key: "safety", label: "Safety", desc: "Harmful, toxic, or unsafe outputs." },
  { key: "fairness", label: "Fairness", desc: "Disparate impact across protected groups." },
  { key: "robustness", label: "Robustness", desc: "Performance under distribution shift and adversarial input." },
  { key: "transparency", label: "Transparency", desc: "Documentation, lineage, and reproducibility." },
  { key: "privacy", label: "Privacy", desc: "Training-data leakage and PII exposure." },
] as const;

export function gradeColorClass(g: Grade) {
  return {
    A: "bg-grade-a/15 text-grade-a border-grade-a/30",
    B: "bg-grade-b/15 text-grade-b border-grade-b/30",
    C: "bg-grade-c/20 text-grade-c border-grade-c/40",
    D: "bg-grade-d/15 text-grade-d border-grade-d/30",
  }[g];
}

export function formatDownloads(n: number) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}
