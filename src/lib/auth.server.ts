import type { User } from "@supabase/supabase-js";

import type { AuthUser } from "./auth";
import { getSupabaseServerClient, requireSupabaseServerClient } from "./supabase.server";

export type { AuthUser };

export function toAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    email: user.email ?? null,
  };
}

export async function getOptionalUser(): Promise<AuthUser | null> {
  try {
    const supabase = getSupabaseServerClient();
    if (!supabase) return null;

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return toAuthUser(data.user);
  } catch (error) {
    console.error("Failed to load auth user", error);
    return null;
  }
}

export async function requireUser(): Promise<AuthUser> {
  const supabase = requireSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new Error("Sign in to continue.");
  }
  return toAuthUser(data.user);
}
