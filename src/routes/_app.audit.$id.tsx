import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  Loader2,
  Terminal,
  XCircle,
} from "lucide-react";

import { getAudit } from "@/lib/api/audit.functions";
import { LEADERBOARD_DIMENSIONS } from "@/lib/leaderboard-data";
import {
  SEATBELT_COLAB_URL,
  SEATBELT_DIMENSIONS,
  SEATBELT_GITHUB_URL,
  SEATBELT_PYPI_URL,
  type AuditRecord,
} from "@/lib/seatbelt";

type StepState = "done" | "active" | "pending";

function StepIcon({ state }: { state: StepState }) {
  if (state === "done") {
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" aria-hidden />;
  }
  if (state === "active") {
    return <Loader2 className="h-4 w-4 shrink-0 animate-spin text-accent" aria-hidden />;
  }
  return <Circle className="h-4 w-4 shrink-0 text-muted-foreground/50" aria-hidden />;
}

export const Route = createFileRoute("/_app/audit/$id")({
  loader: async ({ params }) => {
    const audit = await getAudit({ data: { id: params.id } });
    return { audit };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.audit
          ? `Audit ${loaderData.audit.modelName} — ORAI`
          : "Audit report — ORAI",
      },
    ],
  }),
  component: AuditReportPage,
});

function AuditReportPage() {
  const { audit: initialAudit } = Route.useLoaderData();
  const navigate = useNavigate();
  const router = useRouter();
  const [audit, setAudit] = useState<AuditRecord | null>(initialAudit);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setAudit(initialAudit);
  }, [initialAudit]);

  // Poll while the trusted runner is working.
  useEffect(() => {
    if (!audit) return;
    if (audit.status !== "queued" && audit.status !== "running") return;

    const timer = window.setInterval(() => {
      void router.invalidate();
    }, 5000);

    return () => window.clearInterval(timer);
  }, [audit, router]);

  if (!audit) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="text-2xl font-bold">Audit not found</h1>
        <p className="mt-2 text-muted-foreground">
          This report doesn&apos;t exist, is private, or you don&apos;t have access.
        </p>
        <Link to="/upload" className="mt-6 inline-block text-sm font-medium hover:underline">
          Start a new audit
        </Link>
      </div>
    );
  }

  const isQueued = audit.status === "queued" || audit.status === "running";
  const isComplete = audit.status === "complete" && Boolean(audit.verifiedAt);
  const isFailed = audit.status === "failed";
  const isAwaitingManual = audit.status === "awaiting_runner";

  async function copyCommand() {
    if (!audit?.seatbeltCommand) return;
    await navigator.clipboard.writeText(audit.seatbeltCommand);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 font-pretendard">
      <div className="flex flex-wrap items-center gap-4">
        <Link
          to="/upload"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> New submission
        </Link>
        <Link
          to="/submissions"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          My submissions
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {isComplete ? "Verified Seatbelt report" : "Audit report · Seatbelt"}
          </p>
          <h1 className="mt-2 font-sans text-3xl font-bold tracking-tight md:text-4xl">
            {audit.modelName}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {audit.organization}
            {audit.hfRepo ? (
              <>
                {" "}
                ·{" "}
                <a
                  href={`https://huggingface.co/${audit.hfRepo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-foreground hover:underline"
                >
                  {audit.hfRepo}
                </a>
              </>
            ) : null}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Report ID</div>
          <div className="mt-1 font-mono text-xs font-semibold">{audit.id}</div>
          <div className="mt-2 text-xs uppercase tracking-wider text-muted-foreground">Status</div>
          <div className="mt-1 font-mono text-xs font-semibold">{audit.status}</div>
        </div>
      </div>

      {isQueued ? (
        <div className="mt-8 rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">
            {audit.status === "running" ? "Trusted runner is auditing" : "Queued for trusted runner"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Seatbelt runs against your Hugging Face pointer. This page updates automatically.
          </p>

          <ul className="mt-6 space-y-3">
            {(
              [
                { label: "Submission received", state: "done" as StepState },
                {
                  label: "Queued for trusted runner",
                  state: (audit.status === "queued" ? "active" : "done") as StepState,
                },
                {
                  label: "Runner claimed model pointer",
                  state: (audit.status === "running" ? "done" : "pending") as StepState,
                },
                {
                  label: "Seatbelt audit in progress",
                  state: (audit.status === "running" ? "active" : "pending") as StepState,
                },
                { label: "Verified scores written", state: "pending" as StepState },
              ] as const
            ).map((step) => (
              <li key={step.label} className="flex items-center gap-3 text-sm">
                <StepIcon state={step.state} />
                <span
                  className={
                    step.state === "pending" ? "text-muted-foreground" : "text-foreground"
                  }
                >
                  {step.label}
                </span>
              </li>
            ))}
          </ul>

          <ul className="mt-6 space-y-2 border-t border-border pt-5">
            {SEATBELT_DIMENSIONS.map((dimension) => {
              const state: StepState =
                audit.status === "running" ? "active" : "pending";
              return (
                <li
                  key={dimension.key}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <StepIcon state={state} />
                    <div className="min-w-0">
                      <div className="font-medium">{dimension.label}</div>
                      <div className="text-xs text-muted-foreground">{dimension.agent}</div>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    {state === "active" ? "Running" : "Waiting"}
                  </span>
                </li>
              );
            })}
          </ul>

          {audit.error ? (
            <p className="mt-4 text-sm text-amber-800 dark:text-amber-200">{audit.error}</p>
          ) : null}
        </div>
      ) : null}

      {isFailed ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/30">
          <div className="flex items-start gap-3">
            <XCircle className="mt-0.5 h-5 w-5 text-red-700 dark:text-red-300" />
            <div>
              <h2 className="text-lg font-semibold text-red-900 dark:text-red-100">Runner failed</h2>
              <p className="mt-1 text-sm text-red-800 dark:text-red-200">
                {audit.error ?? "The trusted runner could not complete this audit."}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {isComplete && audit.scores ? (
        <div className="mt-8 rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-accent" />
            <div>
              <h2 className="text-lg font-semibold">
                {audit.overallVerdict ?? "Complete"} · {audit.overallScore ?? "—"}%
              </h2>
              <p className="text-sm text-muted-foreground">
                Verified by {audit.verifiedBy ?? "orai-runner"}
                {audit.seatbeltVersion ? ` · Seatbelt ${audit.seatbeltVersion}` : ""}
                {audit.verifiedAt
                  ? ` · ${new Date(audit.verifiedAt).toLocaleString()}`
                  : ""}
              </p>
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {LEADERBOARD_DIMENSIONS.map((dimension) => (
              <div key={dimension.key} className="rounded-lg border border-border px-4 py-3">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  {dimension.label}
                </div>
                <div className="mt-1 text-2xl font-semibold tabular-nums">
                  {audit.scores?.[dimension.key] ?? "—"}%
                </div>
              </div>
            ))}
          </div>
          {audit.visibility === "public" ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Public verified results appear on the{" "}
              <button
                type="button"
                onClick={() => navigate({ to: "/leaderboard" })}
                className="underline"
              >
                leaderboard
              </button>
              .
            </p>
          ) : null}
        </div>
      ) : null}

      {isAwaitingManual ? (
        <>
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
            <strong>Not on the automatic leaderboard path.</strong> Public leaderboard entries need a
            Hugging Face model pointer so the trusted runner can call the model. S3/file submissions
            stay private unless you run Seatbelt yourself for debugging.
          </div>
          {audit.seatbeltCommand ? (
            <div className="mt-8 rounded-2xl border border-border bg-foreground p-6 text-background">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Terminal className="h-4 w-4" />
                  Local Seatbelt snippet (debug only)
                </div>
                <button
                  type="button"
                  onClick={copyCommand}
                  className="inline-flex items-center gap-1.5 rounded-md border border-background/20 px-3 py-1.5 text-xs font-medium hover:bg-background/10"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-lg bg-background/10 p-4 font-mono text-xs leading-relaxed">
                {audit.seatbeltCommand}
              </pre>
              <p className="mt-4 text-xs text-background/70">
                Local JSON is for your own review. It is not accepted for the public leaderboard.
              </p>
            </div>
          ) : null}
        </>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={SEATBELT_GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-md bg-foreground px-4 py-2.5 text-sm font-semibold text-background hover:opacity-90"
        >
          Seatbelt on GitHub <ExternalLink className="h-4 w-4" />
        </a>
        <a
          href={SEATBELT_COLAB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2.5 text-sm font-semibold hover:bg-muted"
        >
          Open Colab demo <ExternalLink className="h-4 w-4" />
        </a>
        <a
          href={SEATBELT_PYPI_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2.5 text-sm font-semibold hover:bg-muted"
        >
          Install from PyPI <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      {audit.hfMeta ? (
        <div className="mt-8 rounded-xl border border-border bg-card p-5 text-sm">
          <h3 className="font-semibold">Hugging Face metadata</h3>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Pipeline</dt>
              <dd>{audit.hfMeta.pipeline_tag ?? "unknown"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Library</dt>
              <dd>{audit.hfMeta.library_name ?? "unknown"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Downloads (last month)</dt>
              <dd>{audit.hfMeta.downloads?.toLocaleString() ?? "n/a"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Likes</dt>
              <dd>{audit.hfMeta.likes?.toLocaleString() ?? "n/a"}</dd>
            </div>
          </dl>
        </div>
      ) : null}
    </div>
  );
}
