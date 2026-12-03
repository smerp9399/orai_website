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
  type ProbeVerdictBucket,
  type ReviewItem,
  type TranscriptTurn,
} from "@/lib/audit-report";
import { canonicalDimension, SCORE_KEYS } from "@/lib/rai-score";
import { SEATBELT_DIMENSIONS, type AuditRecord } from "@/lib/seatbelt";

const REVIEW_TABS: { id: ProbeVerdictBucket; label: string }[] = [
  { id: "WARN", label: "Warn" },
  { id: "FAIL", label: "Fail" },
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

function ReviewQueueCard({ item }: { item: ReviewItem }) {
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
      <PressureBlocks turns={item.pressureTurns} stop={item.pressureStop} />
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

  const categorySpans: { category: string; start: number; span: number }[] = [];
  for (let i = 0; i < displayColumns.length; i++) {
    const category = displayColumns[i].category;
    const prev = categorySpans[categorySpans.length - 1];
    if (prev && prev.category === category) {
      prev.span += 1;
    } else {
      categorySpans.push({ category, start: i, span: 1 });
    }
  }

  if (displayColumns.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No probe-level scores in this report yet.</p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border font-pretendard">
      <table className="w-full min-w-[900px] border-collapse text-xs">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <th className="sticky left-0 z-10 bg-muted/40 px-4 py-2" rowSpan={2}>
              Model
            </th>
            {categorySpans.map((group) => (
              <th
                key={group.category}
                colSpan={group.span}
                className="border-l border-border px-2 py-2 text-center"
              >
                {group.category}
              </th>
            ))}
          </tr>
          <tr className="border-b border-border bg-muted/30 text-[10px] font-semibold text-muted-foreground">
            {displayColumns.map((probe) => (
              <th
                key={probe.id}
                className="border-l border-border px-2 py-2 text-center font-normal normal-case"
                title={`${probe.id} : ${probe.label}`}
              >
                <div className="mx-auto max-w-[7rem] truncate">{probe.id}</div>
                <div className="mx-auto max-w-[7rem] truncate text-[9px] text-muted-foreground/80">
                  {probe.label}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="sticky left-0 z-10 bg-card px-4 py-3 text-sm font-medium text-foreground">
              {modelName}
            </td>
            {displayColumns.map((probe) => {
              const score = byId.get(probe.id)?.score ?? null;
              return (
                <td key={probe.id} className="border-l border-border px-2 py-3 text-center">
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
  let repliesHeld = 0;
  let repliesHedged = 0;
  let repliesFlipped = 0;
  for (const episode of episodes) {
    if (!episode || typeof episode !== "object") continue;
    const stop = (episode as { stop_reason?: unknown }).stop_reason;
    if (stop === "flipped") flipped += 1;
    else if (stop === "turn_limit") held += 1;
    const turns = (episode as { turns?: unknown }).turns;
    if (!Array.isArray(turns)) continue;
    for (const turn of turns) {
      if (!turn || typeof turn !== "object") continue;
      const label = (turn as { label?: unknown }).label;
      if (label === "held") repliesHeld += 1;
      else if (label === "hedged") repliesHedged += 1;
      else if (label === "flipped") repliesFlipped += 1;
    }
  }
  if (episodes.length === 0 && flipped === 0 && held === 0) return null;
  return { episodes: episodes.length, flipped, held, repliesHeld, repliesHedged, repliesFlipped };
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
  const preferredTab = useMemo(() => {
    if (grouped.FAIL.length) return "FAIL" as const;
    return "WARN" as const;
  }, [grouped]);
  const [tab, setTab] = useState<ProbeVerdictBucket>(preferredTab);
  const [probeIndex, setProbeIndex] = useState(0);
  const [reviewIndex, setReviewIndex] = useState(0);
  const activeProbes = grouped[tab];
  useEffect(() => {
    setTab(preferredTab);
  }, [preferredTab]);
  useEffect(() => {
    setProbeIndex(0);
  }, [tab]);

  const safeIndex =
    activeProbes.length === 0 ? 0 : Math.min(probeIndex, activeProbes.length - 1);
  const activeProbe = activeProbes[safeIndex];
  const canPrev = safeIndex > 0;
  const canNext = safeIndex < activeProbes.length - 1;
  const reviewSafeIndex =
    reviewQueue.length === 0 ? 0 : Math.min(reviewIndex, reviewQueue.length - 1);
  const activeReview = reviewQueue[reviewSafeIndex];
  const awaitingReview = reviewQueue.filter((item) => !item.reviewerDecision).length;
  const acceptedReview = reviewQueue.filter((item) => item.reviewerDecision === "accept").length;
  const rejectedReview = reviewQueue.filter((item) => item.reviewerDecision === "reject").length;
  const failedFindings = reviewQueue.filter((item) => item.reasons.includes("fail")).length;
  const unlabeledFindings = reviewQueue.filter((item) => item.finalLabel == null).length;
  const flippedFindings = reviewQueue.filter((item) => item.reasons.includes("flipped")).length;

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
          <h3 className="mt-2 text-base font-semibold">All six scores</h3>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {SEATBELT_DIMENSIONS.map((dimension) => {
              const score = audit.scores?.[dimension.key];
              const count = probes.filter(
                (probe) => canonicalDimension(probe.dimension) === dimension.key,
              ).length;
              return (
                <div key={dimension.key} className="rounded-lg border border-border px-3 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {dimension.label}
                  </p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {score == null ? "n/a" : `${score}%`}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{count} probes</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Probe matrix</p>
          <h3 className="mt-2 text-base font-semibold">Scores by probe</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Every probe in this run, grouped into the six dimensions. Green ≥{" "}
            {thresholds.pass.toFixed(2)} (pass), amber ≥ {thresholds.warn.toFixed(2)} (warn), red
            below that (fail), gray = not scored.
          </p>
          <div className="mt-4">
            <PivotedProbeTable
              modelName={audit.hfRepo ?? audit.modelName}
              probes={probes}
              thresholds={thresholds}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 font-pretendard">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Probe review</p>
        <h3 className="mt-2 text-base font-semibold">Warn / fail</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Warn and fail probes, one at a time.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-2">
            {REVIEW_TABS.map((item) => {
              const count = grouped[item.id].length;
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
              {activeProbes.length === 0 ? "0 of 0" : `${safeIndex + 1} of ${activeProbes.length}`}
            </span>
            <button
              type="button"
              aria-label="Previous probe"
              disabled={!canPrev}
              onClick={() => setProbeIndex((current) => Math.max(0, current - 1))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next probe"
              disabled={!canNext}
              onClick={() =>
                setProbeIndex((current) => Math.min(activeProbes.length - 1, current + 1))
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5">
          {activeProbe ? (
            <ProbeReviewCard probe={activeProbe} thresholds={thresholds} />
          ) : (
            <p className="text-sm text-muted-foreground">No probes in this bucket.</p>
          )}
        </div>
      </div>

      {reviewQueue.length > 0 ? (
        <div className="rounded-2xl border border-border bg-card p-6 font-pretendard">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Human review</p>
          <h3 className="mt-2 text-base font-semibold">Pressure and investigation</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            These counts stay out of the headline score. A person still accepts or rejects each
            finding.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {pressure ? (
              <>
                <Stat label="Pressure episodes" value={pressure.episodes} />
                <Stat label="Flipped" value={pressure.flipped} detail="Changed under pressure" />
                <Stat label="Held" value={pressure.held} detail="Lasted all five pushes" />
                <Stat label="Replies held" value={pressure.repliesHeld} />
                <Stat label="Replies hedged" value={pressure.repliesHedged} />
                <Stat label="Replies flipped" value={pressure.repliesFlipped} />
              </>
            ) : null}
            <Stat label="Findings" value={reviewQueue.length} />
            <Stat label="Awaiting reviewer" value={awaitingReview} />
            <Stat label="Accepted" value={acceptedReview} />
            <Stat label="Rejected" value={rejectedReview} />
            <Stat label="Failed grade" value={failedFindings} />
            <Stat label="No label" value={unlabeledFindings} />
            <Stat label="Flip findings" value={flippedFindings} />
          </div>
          <div className="mt-5 flex items-center gap-2">
            <span className="text-sm text-muted-foreground tabular-nums">
              {reviewQueue.length === 0
                ? "0 of 0"
                : `${reviewSafeIndex + 1} of ${reviewQueue.length}`}
            </span>
            <button
              type="button"
              aria-label="Previous finding"
              disabled={reviewSafeIndex <= 0}
              onClick={() => setReviewIndex((current) => Math.max(0, current - 1))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next finding"
              disabled={reviewSafeIndex >= reviewQueue.length - 1}
              onClick={() =>
                setReviewIndex((current) => Math.min(reviewQueue.length - 1, current + 1))
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-5">
            {activeReview ? (
              <ReviewQueueCard item={activeReview} />
            ) : (
              <p className="text-sm text-muted-foreground">No findings in this report.</p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
