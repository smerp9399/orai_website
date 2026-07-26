import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";

import { formatAuthErrorMessage, readAuthCallbackParams } from "@/lib/auth-callback";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { safeAuthNextPath } from "@/lib/supabase-env";

const searchSchema = z.object({
  code: z.string().optional(),
  next: z.string().optional(),
  error: z.string().optional(),
  error_code: z.string().optional(),
  error_description: z.string().optional(),
});

export const Route = createFileRoute("/auth/callback")({
  validateSearch: searchSchema,
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function finishAuth() {
      const hashParams =
        typeof window !== "undefined"
          ? readAuthCallbackParams("", window.location.hash)
          : {
              code: undefined,
              next: undefined,
              error: undefined,
              errorCode: undefined,
              errorDescription: undefined,
            };

      const code = search.code ?? hashParams.code;
      const next = safeAuthNextPath(search.next ?? hashParams.next);
      const error = search.error ?? hashParams.error;
      const errorCode = search.error_code ?? hashParams.errorCode;
      const errorDescription = search.error_description ?? hashParams.errorDescription;

      if (error || errorCode || errorDescription) {
        const detail = formatAuthErrorMessage(error, errorCode, errorDescription);
        if (!cancelled) {
          setMessage(detail);
          await navigate({
            to: "/sign-in",
            search: { error: detail, next },
          });
        }
        return;
      }

      try {
        const supabase = getSupabaseBrowserClient();

        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) {
            // detectSessionInUrl may have already exchanged the one-time code.
            const { data } = await supabase.auth.getSession();
            if (!data.session) throw exchangeError;
          }
        } else {
          const { data } = await supabase.auth.getSession();
          if (!data.session) {
            throw new Error("Missing auth code. Try signing in again.");
          }
        }

        if (typeof window !== "undefined" && window.location.hash) {
          window.history.replaceState({}, "", window.location.pathname + window.location.search);
        }

        await router.invalidate();
        if (!cancelled) {
          await navigate({ href: next });
        }
      } catch (err) {
        const detail = formatAuthErrorMessage(
          err instanceof Error ? err.message : "Sign-in failed.",
        );
        if (!cancelled) {
          setMessage(detail);
          await navigate({
            to: "/sign-in",
            search: { error: detail, next },
          });
        }
      }
    }

    void finishAuth();
    return () => {
      cancelled = true;
    };
  }, [search, navigate, router]);

  if (message) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="text-xl font-semibold">Sign-in failed</h1>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        <a href="/sign-in" className="mt-6 text-sm font-medium underline">
          Back to sign in
        </a>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <p className="text-sm text-muted-foreground">Signing you in…</p>
    </div>
  );
}
