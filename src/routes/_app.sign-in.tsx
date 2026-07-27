import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

import { SignInForm } from "@/components/sign-in-form";

const searchSchema = z.object({
  next: z.string().optional(),
  error: z.string().optional(),
});

export const Route = createFileRoute("/_app/sign-in")({
  validateSearch: searchSchema,
  beforeLoad: ({ context, search }) => {
    if (context.user) {
      throw redirect({ href: search.next?.startsWith("/") ? search.next : "/upload" });
    }
  },
  head: () => ({
    meta: [
      { title: "Sign in — ORAI" },
      { name: "description", content: "Sign in to submit models and track your ORAI audits." },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  const { next, error } = Route.useSearch();

  return (
    <div className="mx-auto max-w-md px-6 py-16 font-pretendard">
      <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Account</p>
      <h1 className="mt-2 font-sans text-3xl font-bold tracking-tight">Sign in to ORAI</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Track submissions, reopen audit reports, and keep your leaderboard history in one place.
      </p>

      {error ? (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <SignInForm next={next} />
    </div>
  );
}
