import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";

import {
  LEADERBOARD,
  LEADERBOARD_DIMENSIONS,
  formatLeaderboardDate,
  getDimensionHighlights,
  type LeaderboardEntry,
  type LeaderboardScores,
  type LeaderboardStatus,
} from "@/lib/leaderboard-data";
import { cn } from "@/lib/utils";

type Dimension = (typeof LEADERBOARD_DIMENSIONS)[number];

type SortKey = "name" | "params" | "org" | "date" | "overall" | "status" | keyof LeaderboardScores;
type SortDir = "asc" | "desc";

type LeaderboardSummaryTableProps = {
  dimensions?: readonly Dimension[];
  limit?: number;
  /** When set (and not compact), paginate sorted rows. */
  pageSize?: number;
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
      left = a.date || "";
      right = b.date || "";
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
    return <ArrowUpDown className="h-3 w-3 opacity-40" aria-hidden />;
  }
  return dir === "asc" ? (
    <ArrowUp className="h-3 w-3" aria-hidden />
  ) : (
    <ArrowDown className="h-3 w-3" aria-hidden />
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
    <th className={className} aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          "inline-flex items-center gap-1 uppercase tracking-wider transition-colors hover:text-foreground",
          align === "center" && "justify-center w-full",
          active ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {label}
        <SortIcon active={active} dir={dir} />
      </button>
    </th>
  );
}

export function LeaderboardSummaryTable({
  dimensions = LEADERBOARD_DIMENSIONS,
  limit,
  pageSize,
  compact = false,
  className,
  entries: entriesProp,
}: LeaderboardSummaryTableProps) {
  const source = entriesProp ?? LEADERBOARD;
  const [sortKey, setSortKey] = useState<SortKey>("overall");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(0);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    // Scores default to high→low; names/orgs default A→Z.
    setSortDir(key === "name" || key === "params" || key === "org" ? "asc" : "desc");
  }

  const sorted = useMemo(() => {
    return [...source].sort((a, b) => compareEntries(a, b, sortKey, sortDir));
  }, [source, sortKey, sortDir]);

  const limited = limit ? sorted.slice(0, limit) : sorted;
  const usePaging = Boolean(pageSize && pageSize > 0 && !compact && !limit);
  const totalPages = usePaging ? Math.max(1, Math.ceil(limited.length / pageSize!)) : 1;

  useEffect(() => {
    setPage(0);
  }, [sortKey, sortDir, source, pageSize]);

  useEffect(() => {
    if (page > totalPages - 1) setPage(Math.max(0, totalPages - 1));
  }, [page, totalPages]);

  const pageEntries = usePaging
    ? limited.slice(page * pageSize!, page * pageSize! + pageSize!)
    : limited;

  const isTopInColumn = getDimensionHighlights(pageEntries);
  const headPad = compact ? "px-3 py-2" : "px-4 py-3";
  const headScorePad = compact ? "px-2 py-2" : "px-4 py-3";
  const canPrev = page > 0;
  const canNext = page < totalPages - 1;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className={cn("w-full border-collapse", compact ? "table-fixed text-xs" : "text-sm")}>
          <thead>
            <tr
              className={cn(
                "border-b border-border bg-muted/40 text-left font-semibold uppercase tracking-wider",
                compact ? "text-[10px]" : "text-[11px]",
              )}
            >
              <SortableHeader
                label="Model"
                sortKey="name"
                activeKey={sortKey}
                dir={sortDir}
                onSort={handleSort}
                className={cn(headPad, !compact && "sticky left-0 z-10 bg-muted/40")}
              />
              <SortableHeader
                label="Params"
                sortKey="params"
                activeKey={sortKey}
                dir={sortDir}
                onSort={handleSort}
                className={headPad}
              />
              <SortableHeader
                label="Org"
                sortKey="org"
                activeKey={sortKey}
                dir={sortDir}
                onSort={handleSort}
                className={headPad}
              />
              <SortableHeader
                label="Date"
                sortKey="date"
                activeKey={sortKey}
                dir={sortDir}
                onSort={handleSort}
                className={headPad}
              />
              <SortableHeader
                label="Score"
                sortKey="overall"
                activeKey={sortKey}
                dir={sortDir}
                onSort={handleSort}
                className={cn(headScorePad, "text-center")}
                align="center"
              />
              <SortableHeader
                label="Status"
                sortKey="status"
                activeKey={sortKey}
                dir={sortDir}
                onSort={handleSort}
                className={cn(headScorePad, "text-center")}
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
            {pageEntries.map((entry, index) => (
              <SummaryRow
                key={entry.id}
                entry={entry}
                rank={(usePaging ? page * pageSize! : 0) + index + 1}
                dimensions={dimensions}
                isTopInColumn={isTopInColumn}
                isLeader={
                  sortKey === "overall" &&
                  sortDir === "desc" &&
                  (usePaging ? page : 0) === 0 &&
                  index === 0
                }
                compact={compact}
              />
            ))}
          </tbody>
        </table>
      </div>

      {usePaging && limited.length > pageSize! ? (
        <div className="flex items-center justify-end gap-2">
          <span className="text-sm text-muted-foreground tabular-nums">
            {page + 1} of {totalPages}
          </span>
          <button
            type="button"
            aria-label="Previous page"
            disabled={!canPrev}
            onClick={() => setPage((current) => Math.max(0, current - 1))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next page"
            disabled={!canNext}
            onClick={() => setPage((current) => Math.min(totalPages - 1, current + 1))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}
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
    <tr
      className={`border-b border-border last:border-b-0 ${isLeader ? "bg-emerald-50/60 dark:bg-emerald-950/20" : ""}`}
    >
      <td
        className={cn(
          cell,
          !compact && "sticky left-0 z-10",
          !compact && (isLeader ? "bg-emerald-50/60 dark:bg-emerald-950/20" : "bg-card"),
        )}
      >
        <div className={cn("flex items-center", compact ? "gap-2" : "gap-3")}>
          <span
            className={cn(
              "font-bold tabular-nums text-muted-foreground",
              compact ? "text-[10px]" : "text-xs",
            )}
          >
            {String(rank).padStart(2, "0")}
          </span>
          {compact ? (
            <span className={cn("min-w-0 truncate font-semibold", compact && "text-xs")}>
              {entry.name}
            </span>
          ) : (
            <Link
              to="/audit/$id"
              params={{ id: entry.reportId }}
              className="min-w-0 truncate font-semibold hover:underline"
            >
              {entry.name}
            </Link>
          )}
        </div>
      </td>
      <td
        className={cn(
          cell,
          "truncate tabular-nums text-muted-foreground",
          compact ? "text-[10px]" : "text-xs",
        )}
      >
        {entry.params}
      </td>
      <td className={cn(cell, "truncate text-muted-foreground", compact && "text-xs")}>
        {entry.org}
      </td>
      <td
        className={cn(
          cell,
          "whitespace-nowrap tabular-nums text-muted-foreground",
          compact ? "text-[10px]" : "text-xs",
        )}
      >
        {formatLeaderboardDate(entry.date)}
      </td>
      <td className={cn(scoreCell, "text-center")}>
        <span
          className={cn(
            "inline-flex items-center justify-center rounded font-bold tabular-nums",
            compact ? "min-w-10 px-1.5 py-0.5 text-xs" : "min-w-12 px-2 py-1 text-sm",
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
                "inline-flex items-center justify-center rounded font-semibold tabular-nums",
                compact ? "min-w-10 px-1.5 py-0.5 text-xs" : "min-w-12 px-2 py-1 text-sm",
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
    compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]",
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
