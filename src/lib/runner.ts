import { getSupabaseServiceClient } from "./supabase.server";

export function requireRunnerSecret(request: Request) {
  const expected = process.env.RUNNER_SECRET?.trim();
  if (!expected) {
    throw new Response(JSON.stringify({ error: "Runner is not configured." }), {
      status: 503,
      headers: { "content-type": "application/json" },
    });
  }

  const header = request.headers.get("authorization") ?? "";
  const token = header.toLowerCase().startsWith("bearer ")
    ? header.slice(7).trim()
    : request.headers.get("x-runner-secret")?.trim() ?? "";

  if (!token || token !== expected) {
    throw new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }
}

export function requireServiceClient() {
  const client = getSupabaseServiceClient();
  if (!client) {
    throw new Response(
      JSON.stringify({
        error: "Service role client not configured. Set SUPABASE_SERVICE_ROLE_KEY.",
      }),
      { status: 503, headers: { "content-type": "application/json" } },
    );
  }
  return client;
}

export async function dispatchSeatbeltRunner(auditId: string) {
  const token = process.env.GITHUB_DISPATCH_TOKEN?.trim();
  const repo = process.env.GITHUB_DISPATCH_REPO?.trim();
  if (!token || !repo) {
    console.warn(
      "Skipping GitHub runner dispatch: set GITHUB_DISPATCH_TOKEN and GITHUB_DISPATCH_REPO.",
    );
    return { dispatched: false as const };
  }

  const response = await fetch(`https://api.github.com/repos/${repo}/dispatches`, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      event_type: "seatbelt_audit_queued",
      client_payload: { audit_id: auditId },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    console.error("GitHub dispatch failed", response.status, body);
    return { dispatched: false as const, status: response.status };
  }

  return { dispatched: true as const };
}
