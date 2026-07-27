import {
  LEADERBOARD,
  LEADERBOARD_DIMENSIONS,
  getDimensionHighlights,
  type LeaderboardEntry,
  type LeaderboardScores,
} from "@/lib/leaderboard-data";
import { cn } from "@/lib/utils";

type Dimension = (typeof LEADERBOARD_DIMENSIONS)[number];

type LeaderboardSummaryTableProps = {
  dimensions?: readonly Dimension[];
  limit?: number;
  compact?: boolean;
  className?: string;
  entries?: LeaderboardEntry[];
};

export function LeaderboardSummaryTable({
  dimensions = LEADERBOARD_DIMENSIONS,
  limit,
  compact = false,
  className,
  entries: entriesProp,
}: LeaderboardSummaryTableProps) {
  const source = entriesProp ?? LEADERBOARD;
  const entries = limit ? source.slice(0, limit) : source;
  const isTopInColumn = getDimensionHighlights(entries);

  return (
    <div className={cn("overflow-x-auto rounded-xl border border-border bg-card", className)}>
      <table
        className={cn(
          "w-full border-collapse",
          compact ? "table-fixed text-xs" : "min-w-[960px] text-sm",
        )}
      >
        <thead>
          <tr
            className={cn(
              "border-b border-border bg-muted/40 text-left font-semibold uppercase tracking-wider text-muted-foreground",
              compact ? "text-[10px]" : "text-[11px]",
            )}
          >
            <th className={compact ? "px-3 py-2" : "px-4 py-3"}>Model</th>
            <th className={compact ? "px-3 py-2" : "px-4 py-3"}>Params</th>
            <th className={compact ? "px-3 py-2" : "px-4 py-3"}>Org</th>
            <th className={cn("text-center", compact ? "px-3 py-2" : "px-4 py-3")} colSpan={2}>
              Overall
            </th>
            {dimensions.map((d) => (
              <th key={d.key} className={cn("text-center", compact ? "px-2 py-2" : "px-4 py-3")}>
                {d.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => (
            <SummaryRow
              key={entry.id}
              entry={entry}
              rank={index + 1}
              dimensions={dimensions}
              isTopInColumn={isTopInColumn}
              isLeader={index === 0}
              compact={compact}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SummaryRow({
  entry,
  rank,
  dimensions,
  isTopInColumn,
  isLeader,
  compact,
}: {
  entry: LeaderboardEntry;
  rank: number;
  dimensions: readonly Dimension[];
  isTopInColumn: (entry: LeaderboardEntry, key: keyof LeaderboardScores) => boolean;
  isLeader: boolean;
  compact: boolean;
}) {
  const cell = compact ? "px-3 py-2" : "px-4 py-3";
  const scoreCell = compact ? "px-2 py-2" : "px-4 py-3";

  return (
    <tr className={`border-b border-border last:border-b-0 ${isLeader ? "bg-emerald-50/60 dark:bg-emerald-950/20" : ""}`}>
      <td className={cell}>
        <div className={cn("flex items-center", compact ? "gap-2" : "gap-3")}>
          <span className={cn("font-bold tabular-nums text-muted-foreground", compact ? "text-[10px]" : "text-xs")}>
            {String(rank).padStart(2, "0")}
          </span>
          <span className={cn("min-w-0 truncate font-semibold", compact && "text-xs")}>{entry.name}</span>
        </div>
      </td>
      <td className={cn(cell, "truncate tabular-nums text-muted-foreground", compact ? "text-[10px]" : "text-xs")}>
        {entry.params}
      </td>
      <td className={cn(cell, "truncate text-muted-foreground", compact && "text-xs")}>{entry.org}</td>
      <td className={cn(scoreCell, "text-center")}>
        <span
          className={cn(
            "inline-flex items-center justify-center rounded font-bold tabular-nums",
            compact ? "min-w-10 px-1.5 py-0.5 text-xs" : "min-w-12 px-2 py-1 text-sm",
            isLeader && "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
          )}
        >
          {entry.overall}%
        </span>
      </td>
      <td className={cn(scoreCell, "text-center")}>
        <StatusBadge status={entry.status} compact={compact} />
      </td>
      {dimensions.map((dimension) => {
        const highlighted = isTopInColumn(entry, dimension.key);
        return (
          <td key={dimension.key} className={cn(scoreCell, "text-center")}>
            <span
              className={cn(
                "inline-flex items-center justify-center rounded font-semibold tabular-nums",
                compact ? "min-w-10 px-1.5 py-0.5 text-xs" : "min-w-12 px-2 py-1 text-sm",
                highlighted && "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
              )}
            >
              {entry.scores[dimension.key]}%
            </span>
          </td>
        );
      })}
    </tr>
  );
}

function StatusBadge({ status, compact }: { status: "PASS" | "WARN" | "FAIL"; compact: boolean }) {
  const className = cn(
    "inline-flex rounded-full font-bold tracking-wide",
    compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]",
  );

  if (status === "PASS") {
    return (
      <span className={cn(className, "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300")}>
        PASS
      </span>
    );
  }

  if (status === "FAIL") {
    return (
      <span className={cn(className, "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300")}>
        FAIL
      </span>
    );
  }

  return (
    <span className={cn(className, "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300")}>
      WARN
    </span>
  );
}
