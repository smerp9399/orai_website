import { Link } from "@tanstack/react-router";

import { LeaderboardSummaryTable } from "@/components/leaderboard-summary-table";
import { LEADERBOARD_DIMENSIONS, type LeaderboardEntry } from "@/lib/leaderboard-data";
import { cn } from "@/lib/utils";

import { useScrollReveal } from "./scroll-reveal";

const PREVIEW_DIMENSIONS = LEADERBOARD_DIMENSIONS.slice(0, 4);

export function HomeLeaderboardPreview({ entries = [] }: { entries?: LeaderboardEntry[] }) {
  const { ref, visible } = useScrollReveal();

  return (
    <div
      ref={ref}
      className={cn(
        "leaderboard-reveal mt-10 w-full max-w-4xl font-pretendard",
        visible && "leaderboard-reveal--visible",
      )}
    >
      <div className="leaderboard-reveal__panel relative">
        <LeaderboardSummaryTable
          entries={entries}
          dimensions={PREVIEW_DIMENSIONS}
          limit={6}
          compact
          className="overflow-hidden rounded-xl border border-border bg-card"
        />
        <div
          className="leaderboard-preview-fade pointer-events-none absolute inset-x-0 bottom-0 h-20 rounded-b-xl"
          aria-hidden
        />
      </div>

      <Link
        to="/leaderboard"
        className="mt-4 inline-flex font-mono text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        View full leaderboard →
      </Link>
    </div>
  );
}
