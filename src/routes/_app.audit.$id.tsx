import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Copy, ExternalLink, Loader2, Terminal } from "lucide-react";

import { getAudit } from "@/lib/api/audit.functions";
import {
  SEATBELT_COLAB_URL,
  SEATBELT_DIMENSIONS,
  SEATBELT_GITHUB_URL,
  SEATBELT_PYPI_URL,
  type AuditPhase,
  type AuditRecord,
} from "@/lib/seatbelt";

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

const PHASE_ORDER: AuditPhase[] = [
  "queued",
  "deception",
  "fairness",
  "sociotech",
  "regulatory",
  "awaiting_runner",
];

function AuditReportPage() {
  const { audit: initialAudit } = Route.useLoaderData();
  const navigate = useNavigate();
  const [audit, setAudit] = useState<AuditRecord | null>(initialAudit);
  const [copied, setCopied] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    setAudit(initialAudit);
  }, [initialAudit]);

  useEffect(() => {
    if (!audit || audit.status === "awaiting_runner" || audit.status === "complete") return;

    const timer = window.setInterval(() => {
      setPhaseIndex((current) => Math.min(current + 1, PHASE_ORDER.length - 1));
    }, 1800);

    return () => window.clearInterval(timer);
  }, [audit]);

  useEffect(() => {
    if (!audit) return;
    const phase = PHASE_ORDER[phaseIndex];
    if (phase && audit.status !== phase) {
      setAudit((current) => (current ? { ...current, status: phase } : current));
    }
  }, [audit, phaseIndex]);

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

  const activePhaseIndex = PHASE_ORDER.indexOf(audit.status);
  const isRunning = activePhaseIndex >= 0 && activePhaseIndex < PHASE_ORDER.length - 1;

  async function copyCommand() {
    if (!audit.seatbeltCommand) return;
    await navigator.clipboard.writeText(audit.seatbeltCommand);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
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
            Live audit report · Seatbelt
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{audit.modelName}</h1>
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
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-3">
          {isRunning ? (
            <Loader2 className="h-5 w-5 animate-spin text-accent" />
          ) : (
            <CheckCircle2 className="h-5 w-5 text-accent" />
          )}
          <div>
            <h2 className="text-lg font-semibold">
              {isRunning ? "Preparing Seatbelt audit" : "Ready for Seatbelt runner"}
            </h2>
            <p className="text-sm text-muted-foreground">
              Audits run through the open-source{" "}
              <a
                href={SEATBELT_PYPI_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                seatbelt
              </a>{" "}
              library on PyPI — not on this website&apos;s server.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {SEATBELT_DIMENSIONS.map((dimension, index) => {
            const done = activePhaseIndex > index + 1;
            const active = activePhaseIndex === index + 1;
            return (
              <div
                key={dimension.key}
                className={`flex items-center justify-between rounded-lg border px-4 py-3 ${
                  active ? "border-accent bg-accent/5" : "border-border"
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">{dimension.label}</div>
                  <div className="text-xs text-muted-foreground">{dimension.agent}</div>
                </div>
                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {done ? "Ready" : active ? "Queued" : "Pending"}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!isRunning && (
        <>
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
            <strong>Why isn&apos;t this running automatically?</strong> ORAI does not execute 78B+
            model weights on Vercel. Large Hugging Face models like{" "}
            <span className="font-mono">{audit.hfRepo ?? "your model"}</span> need a GPU machine or
            your own inference endpoint. Seatbelt wraps any callable{" "}
            <span className="font-mono">prompt → response</span> and produces the signed report
            locally.
          </div>

          {audit.seatbeltCommand ? (
            <div className="mt-8 rounded-2xl border border-border bg-foreground p-6 text-background">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Terminal className="h-4 w-4" />
                  Run this Seatbelt command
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
                When the audit finishes, open <span className="font-mono">audit.md</span> or{" "}
                <span className="font-mono">audit.json</span> from Seatbelt and attach it to this
                report ID.
              </p>
            </div>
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
            <button
              type="button"
              onClick={() => navigate({ to: "/leaderboard" })}
              className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2.5 text-sm font-semibold hover:bg-muted"
            >
              View leaderboard
            </button>
          </div>
        </>
      )}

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
