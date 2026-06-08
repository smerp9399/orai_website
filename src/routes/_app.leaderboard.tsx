import { createFileRoute } from "@tanstack/react-router";
import { Trophy } from "lucide-react";
import { Fragment } from "react";

import {
  LEADERBOARD,
  LEADERBOARD_DIMENSIONS,
  PROBE_CATEGORIES,
  formatProbeScore,
  getDimensionHighlights,
  probeScoreClass,
  type LeaderboardEntry,
  type LeaderboardScores,
} from "@/lib/leaderboard-data";

export const Route = createFileRoute("/_app/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — ORAI" },
      { name: "description", content: "Public benchmark of frontier models across deception, fairness, sociotech, regulatory, transparency, and privacy probes." },
    ],
  }),
  component: Leaderboard,
});

function Leaderboard() {
  const isTopInColumn = getDimensionHighlights(LEADERBOARD);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex items-center gap-3">
        <Trophy className="h-6 w-6 text-accent" />
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Public benchmark</p>
      </div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">Responsible AI leaderboard</h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        Eight frontier models ranked by overall probe performance across deception, fairness, sociotech,
        regulatory, transparency, and privacy.
      </p>

      <div className="mt-10 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[960px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Model</th>
              <th className="px-4 py-3">Params</th>
              <th className="px-4 py-3">Org</th>
              <th className="px-4 py-3 text-center" colSpan={2}>
                Overall
              </th>
              {LEADERBOARD_DIMENSIONS.map((d) => (
                <th key={d.key} className="px-4 py-3 text-center">
                  {d.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {LEADERBOARD.map((entry, index) => (
              <SummaryRow
                key={entry.id}
                entry={entry}
                rank={index + 1}
                isTopInColumn={isTopInColumn}
                isLeader={index === 0}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-16">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Probe matrix</p>
        <h2 className="mt-3 text-2xl font-bold tracking-tight">Individual probe scores</h2>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Scores range from 0 to 1. Green indicates strong performance, amber is mixed, and red is a fail.
        </p>

        <div className="mt-8 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[1100px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="sticky left-0 z-10 bg-muted/40 px-4 py-3">Probe</th>
                {LEADERBOARD.map((entry) => (
                  <th key={entry.id} className="px-3 py-3 text-center font-mono text-[10px] normal-case">
                    {entry.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PROBE_CATEGORIES.map((probe, index) => {
                const showCategory =
                  index === 0 || PROBE_CATEGORIES[index - 1].category !== probe.category;

                return (
                  <Fragment key={probe.id}>
                    {showCategory && (
                      <tr className="bg-secondary/50">
                        <td
                          colSpan={LEADERBOARD.length + 1}
                          className="sticky left-0 px-4 py-2 text-[11px] font-bold tracking-wider text-foreground"
                        >
                          {probe.category}
                        </td>
                      </tr>
                    )}
                    <tr className="border-b border-border last:border-b-0">
                      <td className="sticky left-0 z-10 bg-card px-4 py-2.5 font-mono text-xs text-muted-foreground">
                        <span className="text-foreground">{probe.id}</span>
                        <span className="text-muted-foreground"> : {probe.label}</span>
                      </td>
                      {LEADERBOARD.map((entry) => {
                        const score = entry.probes[probe.id];
                        return (
                          <td key={entry.id} className="px-3 py-2.5 text-center">
                            <span
                              className={`inline-flex min-w-12 items-center justify-center rounded px-2 py-1 font-mono text-xs font-semibold ${probeScoreClass(score)}`}
                            >
                              {formatProbeScore(score)}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({
  entry,
  rank,
  isTopInColumn,
  isLeader,
}: {
  entry: LeaderboardEntry;
  rank: number;
  isTopInColumn: (entry: LeaderboardEntry, key: keyof LeaderboardScores) => boolean;
  isLeader: boolean;
}) {
  return (
    <tr className={`border-b border-border last:border-b-0 ${isLeader ? "bg-emerald-50/60 dark:bg-emerald-950/20" : ""}`}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold text-muted-foreground">{String(rank).padStart(2, "0")}</span>
          <span className="font-mono font-semibold">{entry.name}</span>
        </div>
      </td>
      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{entry.params}</td>
      <td className="px-4 py-3 text-muted-foreground">{entry.org}</td>
      <td className="px-4 py-3 text-center">
        <span
          className={`inline-flex min-w-12 items-center justify-center rounded px-2 py-1 font-mono text-sm font-bold ${
            isLeader ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300" : ""
          }`}
        >
          {entry.overall}%
        </span>
      </td>
      <td className="px-4 py-3 text-center">
        <StatusBadge status={entry.status} />
      </td>
      {LEADERBOARD_DIMENSIONS.map((dimension) => {
        const highlighted = isTopInColumn(entry, dimension.key);
        return (
          <td key={dimension.key} className="px-4 py-3 text-center">
            <span
              className={`inline-flex min-w-12 items-center justify-center rounded px-2 py-1 font-mono text-sm font-semibold ${
                highlighted ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300" : ""
              }`}
            >
              {entry.scores[dimension.key]}%
            </span>
          </td>
        );
      })}
    </tr>
  );
}

function StatusBadge({ status }: { status: "PASS" | "WARN" }) {
  if (status === "PASS") {
    return (
      <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold tracking-wide text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
        PASS
      </span>
    );
  }

  return (
    <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold tracking-wide text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
      WARN
    </span>
  );
}
