import { createFileRoute } from "@tanstack/react-router";
import { Trophy } from "lucide-react";
import { Fragment, useMemo } from "react";

import { LeaderboardSummaryTable } from "@/components/leaderboard-summary-table";
import { listVerifiedLeaderboard } from "@/lib/api/audit.functions";
import {
  PROBE_CATEGORIES,
  auditToLeaderboardEntry,
  formatProbeScore,
  probeScoreClass,
  type LeaderboardEntry,
} from "@/lib/leaderboard-data";

export const Route = createFileRoute("/_app/leaderboard")({
  loader: async () => {
    try {
      const verified = await listVerifiedLeaderboard();
      const fromRunner = verified
        .map(auditToLeaderboardEntry)
        .filter((entry): entry is LeaderboardEntry => entry != null);
      return { entries: fromRunner };
    } catch {
      return { entries: [] as LeaderboardEntry[] };
    }
  },
  head: () => ({
    meta: [
      { title: "Leaderboard, ORAI" },
      {
        name: "description",
        content:
          "Public benchmark of models audited by the ORAI Seatbelt runner across deception, fairness, sociotech, regulatory, transparency, and privacy.",
      },
    ],
  }),
  component: Leaderboard,
});

function Leaderboard() {
  const { entries } = Route.useLoaderData();

  const probeModels = useMemo(
    () => [...entries].sort((a, b) => b.overall - a.overall).slice(0, 8),
    [entries],
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 font-pretendard">
      <div className="flex items-center gap-3">
        <Trophy className="h-6 w-6 text-accent" />
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Public benchmark
        </p>
      </div>
      <h1 className="mt-3 font-sans text-3xl font-bold tracking-tight md:text-4xl">
        Responsible AI leaderboard
      </h1>
      <p className="mt-2 text-muted-foreground">
        Models ranked by Seatbelt scores from the ORAI runner. Public submissions must use a Hugging
        Face model pointer. Uploaded JSON is never accepted, to avoid contamination.
      </p>

      <LeaderboardSummaryTable className="mt-10" entries={entries} pageSize={15} />

      <div className="mt-16">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Probe matrix</p>
        <h2 className="mt-3 font-sans text-2xl font-bold tracking-tight">Individual probe scores</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Top 8 models by overall score. Scores range from 0 to 1. Green ≥ 0.90 (pass), amber ≥ 0.63
          (warn), red below that (fail), gray = not scored, matching Seatbelt defaults.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          N/A means that probe was not run for that model. Each evaluation randomly samples 15
          probes per dimension, so not every probe is administered in a given run.
        </p>

        <div className="mt-8 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="sticky left-0 z-10 bg-muted/40 px-4 py-3">Probe</th>
                {probeModels.map((entry) => (
                  <th key={entry.id} className="px-3 py-3 text-center text-[10px] normal-case">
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
                          colSpan={Math.max(probeModels.length, 1) + 1}
                          className="sticky left-0 px-4 py-2 text-[11px] font-bold tracking-wider text-foreground"
                        >
                          {probe.category}
                        </td>
                      </tr>
                    )}
                    <tr className="border-b border-border last:border-b-0">
                      <td className="sticky left-0 z-10 bg-card px-4 py-2.5 text-xs text-muted-foreground">
                        <span className="text-foreground">{probe.id}</span>
                        <span className="text-muted-foreground"> : {probe.label}</span>
                      </td>
                      {probeModels.map((entry) => {
                        const score = entry.probes[probe.id];
                        return (
                          <td key={entry.id} className="px-3 py-2.5 text-center">
                            <span
                              className={`inline-flex min-w-12 items-center justify-center rounded px-2 py-1 font-pretendard text-xs font-semibold tabular-nums ${probeScoreClass(score)}`}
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
