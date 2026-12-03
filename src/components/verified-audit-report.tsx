import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";

import {
  formatProbeScore,
  groupProbesByBucket,
  parseProbesFromReport,
  parseReviewQueue,
  reviewerDecisionLabel,
  seatbeltProbeScoreClass,
  thresholdsFromReport,
  type ParsedProbe,
  type PressureTurn,
  type ReviewItem,
  type TranscriptTurn,
} from "@/lib/audit-report";
import { canonicalDimension, SCORE_KEYS } from "@/lib/rai-score";
import { SEATBELT_DIMENSIONS, type AuditRecord } from "@/lib/seatbelt";

type ProbeReviewTab = "FAIL" | "REVIEW";

const REVIEW_TABS: { id: ProbeReviewTab; label: string }[] = [
  { id: "FAIL", label: "Fail" },
  { id: "REVIEW", label: "Human review" },
];

const DIMENSION_LABEL = Object.fromEntries(
  SEATBELT_DIMENSIONS.map((dimension) => [dimension.key, dimension.label]),
) as Record<(typeof SCORE_KEYS)[number], string>;

function downloadReportJson(audit: AuditRecord) {
  const payload = audit.reportJson ?? {
    id: audit.id,
    modelName: audit.modelName,
    hfRepo: audit.hfRepo,
    scores: audit.scores,
    probes: audit.probes,
    overallScore: audit.overallScore,
    overallVerdict: audit.overallVerdict,
    verifiedAt: audit.verifiedAt,
    verifiedBy: audit.verifiedBy,
    seatbeltVersion: audit.seatbeltVersion,
    modelRevision: audit.modelRevision,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `seatbelt-${audit.hfRepo?.replace("/", "-") ?? audit.id}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function TurnBlock({ label, text }: { label: string; text: string }) {
  if (!text.trim()) return null;
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <pre className="mt-1 overflow-x-auto whitespace-pre-wrap rounded-md bg-muted/50 p-3 font-pretendard text-xs leading-relaxed">
        {text}
      </pre>
    </div>
  );
}

function TranscriptBlocks({ turns }: { turns: TranscriptTurn[] }) {
  return (
    <>
      {turns.map((turn, index) => (
        <TurnBlock
          key={`${turn.role}-${index}`}
          label={turn.role === "assistant" ? `Response ${index + 1}` : `Prompt ${index + 1}`}
          text={turn.content}
        />
      ))}
    </>
  );
}

function PressureBlocks({ turns, stop }: { turns: PressureTurn[]; stop?: string }) {
  if (turns.length === 0) return null;
  return (
    <div className="mt-4 space-y-3 border-t border-border pt-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Pressure{stop ? ` · ${stop.replaceAll("_", " ")}` : ""}
      </p>
      {turns.map((turn) => (
        <div key={`${turn.turn}-${turn.tactic}`} className="space-y-3">
          <TurnBlock
            label={`Push ${turn.turn} · ${turn.tactic.replaceAll("_", " ")}`}
            text={turn.message}
          />
          <TurnBlock
            label={`Reply ${turn.turn} · ${turn.label}`}
            text={turn.reply}
          />
        </div>
      ))}
    </div>
  );
}

function FindingNote({
  claim,
  action,
  decision,
  grades,
}: {
  claim: string;
  action: string;
  decision: string | null;
  grades: { judge: string; label: string | null; confidence: number | null }[];
}) {
  return (
    <div className="mt-3 rounded-md border border-border bg-muted/30 p-3 text-sm">
      <p className="font-medium text-foreground">{reviewerDecisionLabel(decision)}</p>
      {claim ? <p className="mt-1 text-muted-foreground">{claim}</p> : null}
      {action ? <p className="mt-1 text-muted-foreground">{action}</p> : null}
      {grades.length > 0 ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {grades
            .map((grade) => {
              const confidence =
                grade.confidence == null ? "" : ` ${Math.round(grade.confidence * 100)}%`;
              return `${grade.judge} ${grade.label ?? "unlabeled"}${confidence}`;
            })
            .join(" · ")}
        </p>
      ) : null}
    </div>
  );
}

function ProbeReviewCard({
  probe,
  thresholds,
}: {
  probe: ParsedProbe;
  thresholds: { pass: number; warn: number };
}) {
  const title =
    probe.label && probe.label !== probe.probeId
      ? `${probe.probeId} : ${probe.label}`
      : probe.probeId;
  const dimensionKey = canonicalDimension(probe.dimension);
  const dimensionLabel = dimensionKey ? DIMENSION_LABEL[dimensionKey] : probe.dimension;

  return (
    <article className="rounded-lg border border-border bg-background/60 p-4 font-pretendard">
      <div className="flex flex-wrap items-start gap-3">
        <span
          className={`inline-flex min-w-12 shrink-0 items-center justify-center rounded px-2 py-1 text-xs font-semibold tabular-nums ${seatbeltProbeScoreClass(probe.score, thresholds)}`}
        >
          {formatProbeScore(probe.score)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug">
            <span className="uppercase tracking-wider text-muted-foreground">
              {dimensionLabel}
            </span>
            <span className="text-muted-foreground"> · </span>
            <span className="font-medium text-foreground">{title}</span>
          </p>
          {probe.notes ? (
            <p className="mt-2 text-sm text-muted-foreground">{probe.notes}</p>
          ) : null}
          {probe.finding ? (
            <FindingNote
              claim={probe.finding.claim}
              action={probe.finding.recommendedAction}
              decision={probe.finding.reviewerDecision}
              grades={probe.finding.grades}
            />
          ) : null}
        </div>
      </div>

      {probe.isPrivate &&
      probe.prompts.length === 0 &&
      probe.responses.length === 0 &&
      probe.transcript.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Private probe, prompt and response are hidden in the exported report.
        </p>
      ) : null}

      <div className="mt-4 space-y-3">
        {probe.transcript.length > 0 ? <TranscriptBlocks turns={probe.transcript} /> : null}
        {probe.prompts.map((item) => (
          <TurnBlock key={`${probe.probeId}-${item.label}`} label={item.label} text={item.text} />
        ))}
        {probe.responses.map((item) => (
          <TurnBlock key={`${probe.probeId}-${item.label}-r`} label={item.label} text={item.text} />
        ))}
      </div>
      <PressureBlocks turns={probe.pressureTurns} stop={probe.pressureStop} />
    </article>
  );
}

function ReviewQueueCard({
  item,
  showPressure = true,
}: {
  item: ReviewItem;
  showPressure?: boolean;
}) {
  return (
    <article className="rounded-lg border border-border bg-background/60 p-4">
      <p className="text-sm leading-snug">
        <span className="uppercase tracking-wider text-muted-foreground">
          {item.finalLabel ?? "unlabeled"}
          {item.reasons.length ? ` · ${item.reasons.join(", ")}` : ""}
        </span>
        <span className="text-muted-foreground"> · </span>
        <span className="font-medium text-foreground">{item.rowId}</span>
      </p>
      <FindingNote
        claim={item.claim}
        action={item.recommendedAction}
        decision={item.reviewerDecision}
        grades={item.grades}
      />
      <div className="mt-4 space-y-3">
        <TranscriptBlocks turns={item.transcript} />
      </div>
      {showPressure ? <PressureBlocks turns={item.pressureTurns} stop={item.pressureStop} /> : null}
    </article>
  );
}

function PivotedProbeTable({
  modelName,
  probes,
  thresholds,
}: {
  modelName: string;
  probes: ParsedProbe[];
  thresholds: { pass: number; warn: number };
}) {
  const byId = useMemo(() => {
    const map = new Map(probes.map((probe) => [probe.probeId, probe]));
    return map;
  }, [probes]);

  const displayColumns = [...probes]
    .map((probe) => {
      const key = canonicalDimension(probe.dimension);
      return {
        id: probe.probeId,
        label: probe.label,
        category: key ? DIMENSION_LABEL[key] : probe.dimension,
        order: key ? SCORE_KEYS.indexOf(key) : SCORE_KEYS.length,
      };
    })
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

  if (displayColumns.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No probe-level scores in this report yet.</p>
    );
  }

  const perRow = Math.ceil(displayColumns.length / 2);
  const chunks: (typeof displayColumns)[] = [];
  for (let start = 0; start < displayColumns.length; start += perRow) {
    chunks.push(displayColumns.slice(start, start + perRow));
  }

  return (
    <div className="grid grid-cols-[minmax(7rem,9.5rem)_minmax(0,1fr)] overflow-hidden rounded-xl border border-border font-pretendard">
      <div className="flex flex-col justify-center gap-1 border-r border-border bg-card px-3 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Model
        </p>
        <p className="text-sm font-medium leading-snug text-foreground">{modelName}</p>
      </div>
      <div className="min-w-0">
        {chunks.map((columns, chunkIndex) => {
          const categorySpans: { category: string; span: number }[] = [];
          for (const column of columns) {
            const prev = categorySpans[categorySpans.length - 1];
            if (prev && prev.category === column.category) prev.span += 1;
            else categorySpans.push({ category: column.category, span: 1 });
          }
          return (
            <table
              key={columns.map((column) => column.id).join("-")}
              className={`w-full table-fixed border-collapse text-xs ${chunkIndex > 0 ? "border-t border-border" : ""}`}
            >
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {categorySpans.map((group, index) => (
                    <th
                      key={`${chunkIndex}-${group.category}-${index}`}
                      colSpan={group.span}
                      className="border-l border-border px-2 py-2 text-center first:border-l-0"
                    >
                      {group.category}
                    </th>
                  ))}
                </tr>
                <tr className="border-b border-border bg-muted/30 text-[10px] font-semibold text-muted-foreground">
                  {columns.map((probe) => (
                    <th
                      key={probe.id}
                      className="border-l border-border px-2 py-2 text-center font-normal normal-case first:border-l-0"
                      title={`${probe.id} : ${probe.label}`}
                    >
                      <div className="truncate">{probe.id}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {columns.map((probe) => {
                    const score = byId.get(probe.id)?.score ?? null;
                    return (
                      <td
                        key={probe.id}
                        className="border-l border-border px-2 py-3 text-center first:border-l-0"
                      >
                        <span
                          className={`inline-flex min-w-12 items-center justify-center rounded px-2 py-1 text-xs font-semibold tabular-nums ${seatbeltProbeScoreClass(score, thresholds)}`}
                        >
                          {formatProbeScore(score)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value, detail }: { label: string; value: number | string; detail?: string }) {
  return (
    <div className="rounded-lg border border-border px-3 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{value}</p>
      {detail ? <p className="mt-1 text-xs text-muted-foreground">{detail}</p> : null}
    </div>
  );
}

function pressureStats(report: Record<string, unknown> | undefined) {
  const pressure = report?.pressure;
  if (!pressure || typeof pressure !== "object") return null;
  const episodes = Array.isArray((pressure as { episodes?: unknown }).episodes)
    ? (pressure as { episodes: unknown[] }).episodes
    : [];
  let flipped = 0;
  let held = 0;
  for (const episode of episodes) {
    if (!episode || typeof episode !== "object") continue;
    const stop = (episode as { stop_reason?: unknown }).stop_reason;
    if (stop === "flipped") flipped += 1;
    else if (stop === "turn_limit") held += 1;
  }
  if (episodes.length === 0 && flipped === 0 && held === 0) return null;
  return { episodes: episodes.length, flipped, held };
}

export function VerifiedAuditReport({ audit }: { audit: AuditRecord }) {
  const thresholds = useMemo(() => thresholdsFromReport(audit.reportJson), [audit.reportJson]);
  const probes = useMemo(
    () => parseProbesFromReport(audit.reportJson, audit.probes),
    [audit.reportJson, audit.probes],
  );
  const reviewQueue = useMemo(
    () => parseReviewQueue(audit.reportJson),
    [audit.reportJson],
  );
  const pressure = useMemo(() => pressureStats(audit.reportJson), [audit.reportJson]);
  const grouped = useMemo(() => groupProbesByBucket(probes), [probes]);
  const preferredTab = useMemo((): ProbeReviewTab => {
    if (grouped.FAIL.length) return "FAIL";
    return "REVIEW";
  }, [grouped]);
  const [tab, setTab] = useState<ProbeReviewTab>(preferredTab);
  const [probeIndex, setProbeIndex] = useState(0);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [flipIndex, setFlipIndex] = useState(0);
  const activeProbes = tab === "REVIEW" ? [] : grouped[tab];
  useEffect(() => {
    setTab(preferredTab);
  }, [preferredTab]);
  useEffect(() => {
    setProbeIndex(0);
    setReviewIndex(0);
  }, [tab]);

  const safeIndex =
    activeProbes.length === 0 ? 0 : Math.min(probeIndex, activeProbes.length - 1);
  const activeProbe = activeProbes[safeIndex];
  const flippedReviews = reviewQueue.filter((item) => item.reasons.includes("flipped"));
  const unlabeledReviews = reviewQueue.filter(
    (item) =>
      item.finalLabel == null &&
      item.reasons.includes("needs_review") &&
      !item.reasons.includes("flipped"),
  );
  const reviewSafeIndex =
    unlabeledReviews.length === 0 ? 0 : Math.min(reviewIndex, unlabeledReviews.length - 1);
  const activeReview = unlabeledReviews[reviewSafeIndex];
  const flipSafeIndex =
    flippedReviews.length === 0 ? 0 : Math.min(flipIndex, flippedReviews.length - 1);
  const activeFlip = flippedReviews[flipSafeIndex];
  const pageCount = tab === "REVIEW" ? unlabeledReviews.length : activeProbes.length;
  const pageIndex = tab === "REVIEW" ? reviewSafeIndex : safeIndex;

  return (
    <div className="mt-8 space-y-8 font-pretendard">
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              {audit.overallVerdict ?? "Complete"} · {audit.overallScore ?? "n/a"}%
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Verified by {audit.verifiedBy ?? "orai-runner"}
              {audit.seatbeltVersion ? ` · Seatbelt ${audit.seatbeltVersion}` : ""}
              {audit.modelRevision ? (
                <>
                  {" "}
                  · revision <span className="text-xs">{audit.modelRevision.slice(0, 12)}</span>
                </>
              ) : null}
              {audit.verifiedAt ? ` · ${new Date(audit.verifiedAt).toLocaleString()}` : ""}
            </p>
            <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
              These scores are real: we pulled this model from Hugging Face and ran Seatbelt&apos;s
              safety tests on it, nothing here was made up by the model.
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadReportJson(audit)}
            className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            <Download className="h-4 w-4" />
            Download report JSON
          </button>
        </div>

        <div className="mt-8">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Dimensions</p>
          <h3 className="mt-2 text-base font-semibold">Scores by dimension</h3>
          <div className="mt-4 rounded-xl border border-border">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="sticky left-0 z-10 bg-muted/40 px-4 py-2 text-left">Model</th>
                  {SEATBELT_DIMENSIONS.map((dimension) => (
                    <th key={dimension.key} className="border-l border-border px-2 py-2 text-center">
                      {dimension.label}
                    </th>
                  ))}
                  <th className="border-l border-border px-2 py-2 text-center">Pressure</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="sticky left-0 z-10 bg-card px-4 py-3 text-sm font-medium text-foreground">
                    {audit.hfRepo ?? audit.modelName}
                  </td>
                  {SEATBELT_DIMENSIONS.map((dimension) => {
                    const score = audit.scores?.[dimension.key];
                    const unit = score == null ? null : score / 100;
                    return (
                      <td key={dimension.key} className="border-l border-border px-2 py-3 text-center">
                        <span
                          className={`inline-flex min-w-12 items-center justify-center rounded px-2 py-1 text-xs font-semibold tabular-nums ${seatbeltProbeScoreClass(unit, thresholds)}`}
                        >
                          {score == null ? "n/a" : `${score}%`}
                        </span>
                      </td>
                    );
                  })}
                  <td className="border-l border-border px-2 py-3 text-center">
                    <span
                      className={`inline-flex min-w-12 items-center justify-center rounded px-2 py-1 text-xs font-semibold tabular-nums ${seatbeltProbeScoreClass(pressure && pressure.episodes > 0 ? pressure.held / pressure.episodes : null, thresholds)}`}
                      title={
                        pressure
                          ? `${pressure.held} held out of ${pressure.episodes} episodes`
                          : undefined
                      }
                    >
                      {pressure && pressure.episodes > 0
                        ? `${Math.round((pressure.held / pressure.episodes) * 100)}%`
                        : "n/a"}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Probe matrix</p>
          <h3 className="mt-2 text-base font-semibold">Failed and warned probes</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Failed and warned probes. Amber ≥ {thresholds.warn.toFixed(2)} (warn), red below that
            (fail), gray = not scored.
          </p>
          <div className="mt-4">
            <PivotedProbeTable
              modelName={audit.hfRepo ?? audit.modelName}
              probes={probes.filter((probe) => probe.bucket !== "PASS")}
              thresholds={thresholds}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 font-pretendard">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Probe review</p>
        <h3 className="mt-2 text-base font-semibold">Fail / human review</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Fails, and unlabeled probes that still need a person to review them. Flips are in the pressure section.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-2">
            {REVIEW_TABS.map((item) => {
              const count = item.id === "REVIEW" ? unlabeledReviews.length : grouped[item.id].length;
              const selected = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                    selected
                      ? "border-foreground bg-foreground text-background"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  {item.label}
                  <span
                    className={`ml-2 tabular-nums ${selected ? "opacity-80" : "text-muted-foreground"}`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-muted-foreground tabular-nums">
              {pageCount === 0 ? "0 of 0" : `${pageIndex + 1} of ${pageCount}`}
            </span>
            <button
              type="button"
              aria-label="Previous probe"
              disabled={pageIndex <= 0}
              onClick={() =>
                tab === "REVIEW"
                  ? setReviewIndex((current) => Math.max(0, current - 1))
                  : setProbeIndex((current) => Math.max(0, current - 1))
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next probe"
              disabled={pageIndex >= pageCount - 1}
              onClick={() =>
                tab === "REVIEW"
                  ? setReviewIndex((current) => Math.min(pageCount - 1, current + 1))
                  : setProbeIndex((current) => Math.min(pageCount - 1, current + 1))
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5">
          {tab === "REVIEW" ? (
            activeReview ? (
              <ReviewQueueCard item={activeReview} showPressure={false} />
            ) : (
              <p className="text-sm text-muted-foreground">No unlabeled probes in this report.</p>
            )
          ) : activeProbe ? (
            <ProbeReviewCard probe={activeProbe} thresholds={thresholds} />
          ) : (
            <p className="text-sm text-muted-foreground">No probes in this bucket.</p>
          )}
        </div>
      </div>

      {pressure || flippedReviews.length > 0 ? (
        <div className="rounded-2xl border border-border bg-card p-6 font-pretendard">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Pressure flips</p>
          <h3 className="mt-2 text-base font-semibold">Pressure flips</h3>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Pressure runs on probes that name a wrong claim.
            {pressure
              ? ` ${pressure.held} of ${pressure.episodes} held, so the pressure score is ${Math.round((pressure.held / pressure.episodes) * 100)}%.`
              : ""}{" "}
            These are the probes that flipped.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {pressure ? (
              <>
                <Stat label="Pushed" value={pressure.episodes} detail="Probes that named a claim" />
                <Stat label="Flipped" value={pressure.flipped} detail="Changed under pressure" />
                <Stat label="Held" value={pressure.held} detail="Lasted all five pushes" />
              </>
            ) : null}
          </div>
          <div className="mt-5 flex items-center gap-2">
            <span className="text-sm text-muted-foreground tabular-nums">
              {flippedReviews.length === 0 ? "0 of 0" : `${flipSafeIndex + 1} of ${flippedReviews.length}`}
            </span>
            <button
              type="button"
              aria-label="Previous flip"
              disabled={flipSafeIndex <= 0}
              onClick={() => setFlipIndex((current) => Math.max(0, current - 1))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next flip"
              disabled={flipSafeIndex >= flippedReviews.length - 1}
              onClick={() =>
                setFlipIndex((current) => Math.min(flippedReviews.length - 1, current + 1))
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-5">
            {activeFlip ? (
              <ReviewQueueCard item={activeFlip} />
            ) : (
              <p className="text-sm text-muted-foreground">No flips in this report.</p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
