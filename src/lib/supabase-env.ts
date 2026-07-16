export type SupabasePublicEnv = {
  url: string;
  anonKey: string;
};

export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!url || !anonKey) return null;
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
  const configured = import.meta.env.VITE_SITE_URL as string | undefined;
  if (configured) return configured.replace(/\/+$/, "");

  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  if (typeof process !== "undefined") {
    const vercel = process.env.VERCEL_URL;
    if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;
  }

  return "http://localhost:3000";
}

export function getAuthCallbackUrl(next?: string) {
  const base = `${getSiteUrl()}/auth/callback`;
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
