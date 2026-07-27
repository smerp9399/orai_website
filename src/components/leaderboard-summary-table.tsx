import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import {
  LEADERBOARD,
  LEADERBOARD_DIMENSIONS,
  getDimensionHighlights,
  type LeaderboardEntry,
  type LeaderboardScores,
  type LeaderboardStatus,
} from "@/lib/leaderboard-data";
import { cn } from "@/lib/utils";

type Dimension = (typeof LEADERBOARD_DIMENSIONS)[number];

type SortKey =
  | "name"
  | "params"
  | "org"
  | "date"
  | "overall"
  | "status"
  | keyof LeaderboardScores;
type SortDir = "asc" | "desc";

type LeaderboardSummaryTableProps = {
  dimensions?: readonly Dimension[];
  limit?: number;
  compact?: boolean;
  className?: string;
  entries?: LeaderboardEntry[];
};

const STATUS_RANK: Record<LeaderboardStatus, number> = {
  PASS: 3,
  WARN: 2,
  FAIL: 1,
};

function compareEntries(a: LeaderboardEntry, b: LeaderboardEntry, key: SortKey, dir: SortDir) {
  const mul = dir === "asc" ? 1 : -1;
  let left: string | number;
  let right: string | number;

  switch (key) {
    case "name":
      left = a.name.toLowerCase();
      right = b.name.toLowerCase();
      break;
    case "params":
      left = a.params.toLowerCase();
      right = b.params.toLowerCase();
      break;
    case "org":
      left = a.org.toLowerCase();
      right = b.org.toLowerCase();
      break;
    case "date":
      left = a.date;
      right = b.date;
      break;
    case "overall":
      left = a.overall;
      right = b.overall;
      break;
    case "status":
      left = STATUS_RANK[a.status];
      right = STATUS_RANK[b.status];
      break;
    default:
      left = a.scores[key];
      right = b.scores[key];
      break;
  }

  if (left < right) return -1 * mul;
  if (left > right) return 1 * mul;
  return a.name.localeCompare(b.name);
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) {
    return <ArrowUpDown className="h-3 w-3 shrink-0 opacity-40" aria-hidden />;
  }
  return dir === "asc" ? (
    <ArrowUp className="h-3 w-3 shrink-0" aria-hidden />
  ) : (
    <ArrowDown className="h-3 w-3 shrink-0" aria-hidden />
  );
}

function SortableHeader({
  label,
  sortKey,
  activeKey,
  dir,
  onSort,
  className,
  align = "left",
}: {
  label: string;
  sortKey: SortKey;
  activeKey: SortKey;
  dir: SortDir;
  onSort: (key: SortKey) => void;
  className?: string;
  align?: "left" | "center";
}) {
  const active = activeKey === sortKey;
  return (
    <th
      className={className}
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          "inline-flex max-w-full items-center gap-0.5 uppercase tracking-wider transition-colors hover:text-foreground",
          align === "center" && "w-full justify-center",
          active ? "text-foreground" : "text-muted-foreground",
        )}
      >
        <span className="truncate">{label}</span>
        <SortIcon active={active} dir={dir} />
      </button>
    </th>
  );
}

export function LeaderboardSummaryTable({
  dimensions = LEADERBOARD_DIMENSIONS,
  limit,
  compact = false,
  className,
  entries: entriesProp,
}: LeaderboardSummaryTableProps) {
  const source = entriesProp ?? LEADERBOARD;
  const [sortKey, setSortKey] = useState<SortKey>("overall");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDir(
      key === "name" || key === "params" || key === "org" || key === "date" ? "asc" : "desc",
    );
  }

  const sorted = useMemo(() => {
    return [...source].sort((a, b) => compareEntries(a, b, sortKey, sortDir));
  }, [source, sortKey, sortDir]);

  const entries = limit ? sorted.slice(0, limit) : sorted;
  const isTopInColumn = getDimensionHighlights(entries);
  const headPad = compact ? "px-1.5 py-2" : "px-2 py-2.5";
  const headScorePad = compact ? "px-1 py-2" : "px-1.5 py-2.5";

  return (
    <div className={cn("w-full rounded-xl border border-border bg-card", className)}>
      <table className={cn("w-full table-fixed border-collapse", compact ? "text-[10px]" : "text-xs")}>
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left font-semibold uppercase tracking-wider">
            <SortableHeader
              label="Model"
              sortKey="name"
              activeKey={sortKey}
              dir={sortDir}
              onSort={handleSort}
              className={cn(headPad, "w-[18%]")}
            />
            <SortableHeader
              label="Params"
              sortKey="params"
              activeKey={sortKey}
              dir={sortDir}
              onSort={handleSort}
              className={cn(headPad, "w-[8%]")}
            />
            <SortableHeader
              label="Org"
              sortKey="org"
              activeKey={sortKey}
              dir={sortDir}
              onSort={handleSort}
              className={cn(headPad, "w-[10%]")}
            />
            <SortableHeader
              label="Date"
              sortKey="date"
              activeKey={sortKey}
              dir={sortDir}
              onSort={handleSort}
              className={cn(headPad, "w-[8%]")}
            />
            <SortableHeader
              label="Score"
              sortKey="overall"
              activeKey={sortKey}
              dir={sortDir}
              onSort={handleSort}
              className={cn(headScorePad, "w-[7%] text-center")}
              align="center"
            />
            <SortableHeader
              label="Status"
              sortKey="status"
              activeKey={sortKey}
              dir={sortDir}
              onSort={handleSort}
              className={cn(headScorePad, "w-[7%] text-center")}
              align="center"
            />
            {dimensions.map((d) => (
              <SortableHeader
                key={d.key}
                label={d.label}
                sortKey={d.key}
                activeKey={sortKey}
                dir={sortDir}
                onSort={handleSort}
                className={cn(headScorePad, "text-center")}
                align="center"
              />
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
              isLeader={sortKey === "overall" && sortDir === "desc" && index === 0}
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
  const cell = compact ? "px-1.5 py-2" : "px-2 py-2.5";
  const scoreCell = compact ? "px-1 py-2" : "px-1.5 py-2.5";

  return (
    <tr
      className={`border-b border-border last:border-b-0 ${isLeader ? "bg-emerald-50/60 dark:bg-emerald-950/20" : ""}`}
    >
      <td className={cell}>
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="shrink-0 font-bold tabular-nums text-muted-foreground">
            {String(rank).padStart(2, "0")}
          </span>
          <span className="min-w-0 truncate font-semibold" title={entry.name}>
            {entry.name}
          </span>
        </div>
      </td>
      <td className={cn(cell, "truncate tabular-nums text-muted-foreground")} title={entry.params}>
        {entry.params}
      </td>
      <td className={cn(cell, "truncate text-muted-foreground")} title={entry.org}>
        {entry.org}
      </td>
      <td className={cn(cell, "tabular-nums text-muted-foreground whitespace-nowrap")}>
        {entry.date}
      </td>
      <td className={cn(scoreCell, "text-center")}>
        <span
          className={cn(
            "inline-flex items-center justify-center rounded px-1.5 py-0.5 font-bold tabular-nums",
            isLeader &&
              "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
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
                "inline-flex items-center justify-center rounded px-1.5 py-0.5 font-semibold tabular-nums",
                highlighted &&
                  "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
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
    compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[10px]",
  );

  if (status === "PASS") {
    return (
      <span
        className={cn(
          className,
          "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
        )}
      >
        PASS
      </span>
    );
  }

  if (status === "FAIL") {
    return (
      <span
        className={cn(className, "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300")}
      >
        FAIL
      </span>
    );
  }

  return (
    <span
      className={cn(
        className,
        "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
      )}
    >
      WARN
    </span>
  );
}
