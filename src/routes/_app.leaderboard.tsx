import { createFileRoute, Link } from "@tanstack/react-router";
import { MODELS, gradeColorClass, formatDownloads } from "@/lib/models-data";
import { Trophy } from "lucide-react";

export const Route = createFileRoute("/_app/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — ORAI" },
      { name: "description", content: "The highest-scoring responsibly-audited AI models." },
    ],
  }),
  component: Leaderboard,
});

function Leaderboard() {
  const ranked = [...MODELS].sort((a, b) => b.score - a.score);
  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex items-center gap-3">
        <Trophy className="h-6 w-6 text-accent" />
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Public benchmark</p>
      </div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">Responsible AI leaderboard</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Ranked by composite score across safety, fairness, robustness, transparency, and privacy.
        Updated as new audits complete.
      </p>

      <div className="mt-10 overflow-hidden rounded-xl border border-border bg-card">
        {ranked.map((m, i) => (
          <Link
            key={m.id}
            to="/models/$id"
            params={{ id: m.id }}
            className="grid grid-cols-[40px_1fr_auto_auto] items-center gap-4 border-b border-border px-5 py-4 transition-colors last:border-b-0 hover:bg-muted/40"
          >
            <div className="font-mono text-sm font-bold text-muted-foreground">
              {String(i + 1).padStart(2, "0")}
            </div>
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground">{m.org}</div>
              <div className="truncate font-mono text-sm font-semibold">{m.name}</div>
            </div>
            <div className="hidden text-right text-xs text-muted-foreground sm:block">
              {formatDownloads(m.downloads)} downloads
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-lg font-bold">{m.score}</span>
              <span className={`inline-flex h-8 w-8 items-center justify-center rounded-md border font-mono text-sm font-bold ${gradeColorClass(m.grade)}`}>
                {m.grade}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
