import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequestUrl } from "@tanstack/react-start/server";
import { z } from "zod";

import { getOptionalUser } from "../auth.server";
import { safeAuthNextPath } from "../supabase-env";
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

export const exchangeAuthCode = createServerFn({ method: "GET" })
  .inputValidator(
    z
      .object({
        code: z.string().optional(),
        next: z.string().optional(),
      })
      .optional(),
  )
  .handler(async ({ data }) => {
    const url = getRequestUrl({ xForwardedHost: true, xForwardedProto: true });
    const code = data?.code ?? url.searchParams.get("code") ?? undefined;
    const next = safeAuthNextPath(data?.next ?? url.searchParams.get("next"));

    if (!code) {
      throw redirect({
        to: "/sign-in",
        search: { error: "missing_code", next },
      });
    }

    const supabase = requireSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      throw redirect({
        to: "/sign-in",
        search: { error: error.message, next },
      });
    }

    throw redirect({ href: next });
  });
