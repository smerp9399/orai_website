import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { getOptionalUser } from "../auth.server";
import { requireSupabaseServerClient } from "../supabase.server";

export const getCurrentUser = createServerFn({ method: "GET" }).handler(async () => {
  return getOptionalUser();
});

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
  const supabase = requireSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(error.message);
  }
  throw redirect({ to: "/" });
});
