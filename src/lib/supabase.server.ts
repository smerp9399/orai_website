import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getCookies, setCookie, setResponseHeader } from "@tanstack/react-start/server";

import { getSupabasePublicEnv, requireSupabasePublicEnv } from "./supabase-env";

export function getSupabaseServerClient(): SupabaseClient | null {
  const env = getSupabasePublicEnv();
  if (!env) return null;

  try {
    return createServerClient(env.url, env.anonKey, {
      cookies: {
        getAll() {
          return Object.entries(getCookies()).map(([name, value]) => ({
            name,
            value,
          }));
        },
        setAll(cookiesToSet, headers) {
          for (const cookie of cookiesToSet) {
            setCookie(cookie.name, cookie.value, cookie.options);
          }
          const responseHeaders = headers ?? {
            "Cache-Control": "private, no-cache, no-store, must-revalidate, max-age=0",
            Expires: "0",
            Pragma: "no-cache",
          };
          Object.entries(responseHeaders).forEach(([key, value]) => {
            setResponseHeader(key as "Cache-Control", value);
          });
        },
      },
    });
  } catch (error) {
    console.error("Failed to create Supabase server client", error);
    return null;
  }
}

export function requireSupabaseServerClient(): SupabaseClient {
  const client = getSupabaseServerClient();
  if (!client) {
    throw new Error(
      "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.",
    );
  }
  return client;
}

/** Service role bypasses RLS — server-only, for trusted status updates later. */
export function getSupabaseServiceClient(): SupabaseClient | null {
  const env = getSupabasePublicEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env || !serviceKey) return null;

  return createClient(env.url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function assertSupabaseConfigured() {
  requireSupabasePublicEnv();
}
