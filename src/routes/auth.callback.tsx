import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { exchangeAuthCode } from "@/lib/api/auth.functions";

const searchSchema = z.object({
  code: z.string().optional(),
  next: z.string().optional(),
  error: z.string().optional(),
  error_description: z.string().optional(),
});

export const Route = createFileRoute("/auth/callback")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({
    code: search.code,
    next: search.next,
    error: search.error,
    errorDescription: search.error_description,
  }),
  loader: async ({ deps }) => {
    if (deps.error) {
      const message = deps.errorDescription ?? deps.error;
      throw new Error(message);
    }

    await exchangeAuthCode({
      data: {
        code: deps.code,
        next: deps.next,
      },
    });
  },
  component: AuthCallbackPage,
  errorComponent: AuthCallbackError,
});

function AuthCallbackPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <p className="text-sm text-muted-foreground">Signing you in…</p>
    </div>
  );
}

function AuthCallbackError({ error }: { error: Error }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
      <h1 className="text-xl font-semibold">Sign-in failed</h1>
      <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
      <a href="/sign-in" className="mt-6 text-sm font-medium underline">
        Back to sign in
      </a>
    </div>
  );
}
