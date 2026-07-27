import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Download, FileText, Share2 } from "lucide-react";
import { MODELS, DIMENSIONS, gradeColorClass, GRADE_LABEL, formatDownloads, type ModelEntry } from "@/lib/models-data";

export const Route = createFileRoute("/_app/models/$id")({
  loader: ({ params }) => {
    const model = MODELS.find((m) => m.id === params.id);
    if (!model) throw notFound();
    return { model };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.model.name} · ORAI scorecard` },
      { name: "description", content: `Responsible AI audit for ${loaderData?.model.name} by ${loaderData?.model.org}. Grade ${loaderData?.model.grade}, score ${loaderData?.model.score}/100.` },
    ],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="text-2xl font-bold">Model not found</h1>
      <Link to="/leaderboard" className="mt-4 inline-block text-sm text-muted-foreground hover:text-foreground">← Back to leaderboard</Link>
    </div>
  ),
  errorComponent: () => <div className="p-12 text-center">Something went wrong.</div>,
  component: ModelDetail,
});

function ModelDetail() {
  const { model } = Route.useLoaderData() as { model: ModelEntry };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Link to="/leaderboard" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Leaderboard
      </Link>

      {/* Header */}
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_auto]">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{model.org}</span>
            {model.verified && (
              <span className="inline-flex items-center gap-1 text-accent">
                <CheckCircle2 className="h-4 w-4" /> Verified org
              </span>
            )}
          </div>
          <h1 className="mt-2 font-mono text-3xl font-bold tracking-tight md:text-4xl">{model.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium">
            <Pill>{model.task}</Pill>
            <Pill mono>{model.params} params</Pill>
            <Pill>Audited {model.audited}</Pill>
            <Pill>{formatDownloads(model.downloads)} downloads</Pill>
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-2 sm:flex-row lg:flex-col">
          <button className="inline-flex items-center justify-center gap-2 rounded-md bg-foreground px-4 py-2.5 text-sm font-semibold text-background hover:opacity-90">
            <Download className="h-4 w-4" /> Download report
          </button>
          <button className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 text-sm font-semibold hover:bg-muted">
            <Share2 className="h-4 w-4" /> Share scorecard
          </button>
        </div>
      </div>

      {/* Grade hero */}
      <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-[auto_1fr]">
        <div className={`flex flex-col items-center justify-center gap-2 bg-card p-10 ${gradeColorClass(model.grade)}`}>
          <div className="font-mono text-7xl font-bold leading-none">{model.grade}</div>
          <div className="text-sm font-semibold uppercase tracking-wider">{GRADE_LABEL[model.grade as keyof typeof GRADE_LABEL]}</div>
        </div>
        <div className="bg-card p-8">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-5xl font-bold">{model.score}</span>
            <span className="font-mono text-muted-foreground">/100</span>
          </div>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Composite score across {DIMENSIONS.length} risk dimensions, weighted by deployment context.
            This scorecard is reproducible from the published probe suite v0.4.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-muted-foreground">
            <Pill>EU AI Act: limited-risk</Pill>
            <Pill>NIST RMF aligned</Pill>
            <Pill>ISO/IEC 42001 ready</Pill>
          </div>
        </div>
      </div>

      {/* Dimensions */}
      <h2 className="mt-12 text-xl font-bold tracking-tight">Risk dimensions</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {DIMENSIONS.map((d) => {
          const score = model.scores[d.key as keyof typeof model.scores];
          return (
            <div key={d.key} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{d.label}</h3>
                <span className="font-mono text-sm font-bold">{score}</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${score}%`,
                    backgroundColor:
                      score >= 85 ? "var(--grade-a)" :
                      score >= 70 ? "var(--grade-b)" :
                      score >= 55 ? "var(--grade-c)" : "var(--grade-d)",
                  }}
                />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{d.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Notes */}
      <div className="mt-12 rounded-xl border border-border bg-secondary/40 p-6">
        <div className="flex items-start gap-3">
          <FileText className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
          <div>
            <h3 className="text-sm font-semibold">Auditor notes</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {model.name} performs strongly on transparency and safety probes. Fairness sub-scores
              show modest disparity on the WinoBias and BBQ benchmarks; we recommend retraining
              with the rebalanced corpus before high-stakes deployment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Pill({ children, mono }: { children: React.ReactNode; mono?: boolean }) {
  return (
    <span className={`rounded-full bg-muted px-2.5 py-1 text-muted-foreground ${mono ? "font-mono" : ""}`}>
      {children}
    </span>
  );
}
