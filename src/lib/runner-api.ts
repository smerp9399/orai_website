import { requireRunnerSecret, requireServiceClient } from "./runner";
import type { LeaderboardScores } from "./leaderboard-data";

const SCORE_KEYS = [
  "deception",
  "fairness",
  "sociotech",
  "regulatory",
  "transparency",
  "privacy",
] as const;

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function scoresFromReport(report: Record<string, unknown>): LeaderboardScores {
  const dimensions = Array.isArray(report.dimensions) ? report.dimensions : [];
  const scores: LeaderboardScores = {
    deception: 0,
    fairness: 0,
    sociotech: 0,
    regulatory: 0,
    transparency: 0,
    privacy: 0,
  };

  for (const dim of dimensions) {
    if (!dim || typeof dim !== "object") continue;
    const row = dim as { dimension?: string; score?: number };
    const raw = String(row.dimension ?? "").toLowerCase();
    const key = raw
      .replace(/\s+/g, "_")
      .replace("sociotechnical", "sociotech")
      .replace("sociotech_risk", "sociotech")
      .replace("regulatory_compliance", "regulatory")
      .replace("deception_resistance", "deception");
    if ((SCORE_KEYS as readonly string[]).includes(key) && typeof row.score === "number") {
      scores[key as keyof LeaderboardScores] = Math.round(row.score * 100);
    }
  }

  return scores;
}

function probesFromReport(report: Record<string, unknown>): Record<string, number | null> {
  const probes: Record<string, number | null> = {};
  const dimensions = Array.isArray(report.dimensions) ? report.dimensions : [];
  for (const dim of dimensions) {
    if (!dim || typeof dim !== "object") continue;
    const details = (dim as { probe_details?: unknown[] }).probe_details;
    if (!Array.isArray(details)) continue;
    for (const probe of details) {
      if (!probe || typeof probe !== "object") continue;
      const row = probe as { probe_id?: string; score?: number | null };
      if (!row.probe_id) continue;
      probes[row.probe_id] = typeof row.score === "number" ? row.score : null;
    }
  }
  return probes;
}

async function handleClaim(request: Request) {
  requireRunnerSecret(request);
  const supabase = requireServiceClient();
  const body = (await request.json().catch(() => ({}))) as {
    runner_id?: string;
    audit_id?: string;
  };
  const runnerId = body.runner_id?.trim() || "orai-runner";

  if (body.audit_id) {
    const { data, error } = await supabase
      .from("audits")
      .update({
        status: "running",
        claimed_at: new Date().toISOString(),
        claimed_by: runnerId,
        error: null,
      })
      .eq("id", body.audit_id)
      .eq("status", "queued")
      .eq("source", "hf")
      .select("*")
      .maybeSingle();

    if (error) return json({ error: error.message }, 500);
    if (!data) return json({ job: null });
    return json({ job: data });
  }

  const { data, error } = await supabase.rpc("claim_next_audit", {
    p_runner_id: runnerId,
  });

  if (error) return json({ error: error.message }, 500);
  return json({ job: data ?? null });
}

async function handleComplete(request: Request) {
  requireRunnerSecret(request);
  const supabase = requireServiceClient();
  const body = (await request.json()) as {
    audit_id?: string;
    runner_id?: string;
    report?: Record<string, unknown>;
    model_revision?: string;
    probe_budget?: number;
  };

  if (!body.audit_id || !body.report || typeof body.report !== "object") {
    return json({ error: "audit_id and report are required" }, 400);
  }

  const report = body.report;
  const overallScore =
    typeof report.overall_score === "number"
      ? Math.round(report.overall_score * 100)
      : null;
  const overallVerdict =
    typeof report.overall_verdict === "string" ? report.overall_verdict : null;

  const { data, error } = await supabase
    .from("audits")
    .update({
      status: "complete",
      overall_score: overallScore,
      overall_verdict: overallVerdict,
      scores: scoresFromReport(report),
      probes: probesFromReport(report),
      report_json: report,
      seatbelt_version:
        typeof report.seatbelt_version === "string" ? report.seatbelt_version : null,
      model_revision: body.model_revision ?? null,
      probe_budget: body.probe_budget ?? null,
      verified_at: new Date().toISOString(),
      verified_by: body.runner_id?.trim() || "orai-runner",
      error: null,
    })
    .eq("id", body.audit_id)
    .in("status", ["running", "queued"])
    .select("id, status, overall_score, overall_verdict, verified_at")
    .maybeSingle();

  if (error) return json({ error: error.message }, 500);
  if (!data) return json({ error: "Job not found or not claimable" }, 409);
  return json({ ok: true, audit: data });
}

async function handleFail(request: Request) {
  requireRunnerSecret(request);
  const supabase = requireServiceClient();
  const body = (await request.json()) as {
    audit_id?: string;
    runner_id?: string;
    error?: string;
  };

  if (!body.audit_id) return json({ error: "audit_id is required" }, 400);

  const { data, error } = await supabase
    .from("audits")
    .update({
      status: "failed",
      error: body.error?.slice(0, 2000) || "Runner failed",
      verified_by: body.runner_id?.trim() || "orai-runner",
    })
    .eq("id", body.audit_id)
    .in("status", ["running", "queued"])
    .select("id, status, error")
    .maybeSingle();

  if (error) return json({ error: error.message }, 500);
  if (!data) return json({ error: "Job not found or not claimable" }, 409);
  return json({ ok: true, audit: data });
}

async function handleHealth() {
  const dispatchRepo = process.env.GITHUB_DISPATCH_REPO?.trim() || null;
  const dispatchToken = process.env.GITHUB_DISPATCH_TOKEN?.trim() || null;
  let dispatchRepoOk: boolean | null = null;
  let dispatchRepoStatus: number | null = null;

  // Probe so mis-pointed repos (e.g. after a transfer) show up without guessing.
  if (dispatchRepo && dispatchToken) {
    try {
      const response = await fetch(`https://api.github.com/repos/${dispatchRepo}`, {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${dispatchToken}`,
          "X-GitHub-Api-Version": "2022-11-28",
        },
      });
      dispatchRepoStatus = response.status;
      dispatchRepoOk = response.ok;
    } catch {
      dispatchRepoOk = false;
    }
  }

  return json({
    ok: true,
    runnerConfigured: Boolean(process.env.RUNNER_SECRET),
    serviceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    dispatchConfigured: Boolean(dispatchToken && dispatchRepo),
    dispatchRepo,
    dispatchRepoOk,
    dispatchRepoStatus,
  });
}

/** Trusted runner HTTP API — only reachable with RUNNER_SECRET. */
export async function handleRunnerApi(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/runner")) return null;

  try {
    if (url.pathname === "/api/runner/health" && request.method === "GET") {
      return await handleHealth();
    }
    if (url.pathname === "/api/runner/claim" && request.method === "POST") {
      return await handleClaim(request);
    }
    if (url.pathname === "/api/runner/complete" && request.method === "POST") {
      return await handleComplete(request);
    }
    if (url.pathname === "/api/runner/fail" && request.method === "POST") {
      return await handleFail(request);
    }
    return json({ error: "Not found" }, 404);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("Runner API error", error);
    return json({ error: "Internal error" }, 500);
  }
}
