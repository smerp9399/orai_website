import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { MODELS, gradeColorClass, formatDownloads, type ModelEntry } from "@/lib/models-data";

export function ModelCard({ m }: { m: ModelEntry }) {
  return (
    <Link
      to="/models/$id"
      params={{ id: m.id }}
      className="group block rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-[0_8px_28px_-12px_oklch(0.18_0.015_240/0.18)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="truncate">{m.org}</span>
            {m.verified && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-accent" />}
          </div>
          <h3 className="mt-1 truncate font-mono text-[15px] font-semibold tracking-tight group-hover:underline">
            {m.name}
          </h3>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border font-mono text-base font-bold ${gradeColorClass(m.grade)}`}
        >
          {m.grade}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
        <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">{m.task}</span>
        <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-muted-foreground">{m.params}</span>
      </div>

      <div className="mt-5 grid grid-cols-5 gap-1">
        {Object.values(m.scores).map((v, i) => (
          <div key={i} className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-foreground"
              style={{ width: `${v}%` }}
            />
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-mono">Score {m.score}/100</span>
        <span>{formatDownloads(m.downloads)} downloads</span>
      </div>
    </Link>
  );
}

export function ModelGrid({ items = MODELS }: { items?: ModelEntry[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((m) => (
        <ModelCard key={m.id} m={m} />
      ))}
    </div>
  );
}
