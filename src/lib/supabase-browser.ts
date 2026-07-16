import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabasePublicEnv } from "./supabase-env";

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient() {
  if (browserClient) return browserClient;
  const env = requireSupabasePublicEnv();
  browserClient = createBrowserClient(env.url, env.anonKey);
  return browserClient;
}
