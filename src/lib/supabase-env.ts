export type SupabasePublicEnv = {
  url: string;
  anonKey: string;
};

function readEnv(name: "VITE_SUPABASE_URL" | "VITE_SUPABASE_ANON_KEY" | "VITE_SITE_URL") {
  const fromImportMeta = import.meta.env[name] as string | undefined;
  const fromProcess =
    typeof process !== "undefined" ? (process.env[name] as string | undefined) : undefined;
  const raw = fromImportMeta || fromProcess;
  if (!raw) return undefined;
  // Strip quotes/whitespace that often sneak in from dashboard pastes.
  return raw.trim().replace(/^['"]|['"]$/g, "");
}

function isValidHttpUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = readEnv("VITE_SUPABASE_URL");
  const anonKey = readEnv("VITE_SUPABASE_ANON_KEY");
  if (!url || !anonKey || !isValidHttpUrl(url)) return null;
  return { url, anonKey };
}

export function requireSupabasePublicEnv(): SupabasePublicEnv {
  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error(
      "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.",
    );
  }
  return env;
}

export function getSiteUrl() {
  const configured = readEnv("VITE_SITE_URL");
  if (configured && isValidHttpUrl(configured)) {
    return configured.replace(/\/+$/, "");
  }

  return "https://www.tryorai.com";
}

export function getAuthCallbackUrl(next?: string) {
  // Prefer the live origin so OAuth/magic-link redirects stay on the same host
  // the user started from (www vs apex, previews, etc.).
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin.replace(/\/+$/, "")
      : getSiteUrl();
  const base = `${origin}/auth/callback`;
  if (!next) return base;
  const params = new URLSearchParams({ next });
  return `${base}?${params.toString()}`;
}

export function safeAuthNextPath(next: string | null | undefined, fallback = "/upload") {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return fallback;
  }
  return next;
}
