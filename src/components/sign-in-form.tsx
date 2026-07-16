import { Link } from "@tanstack/react-router";
import { Github, Loader2, Mail } from "lucide-react";
import { useState } from "react";

import { getAuthCallbackUrl, getSupabasePublicEnv } from "@/lib/supabase-env";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

export function SignInForm({ next }: { next?: string }) {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"github" | "google" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const configured = Boolean(getSupabasePublicEnv());
  const redirectTo = getAuthCallbackUrl(next?.startsWith("/") ? next : "/upload");

  async function signInWithProvider(provider: "github" | "google") {
    setError(null);
    setMessage(null);
    setOauthLoading(provider);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo },
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start OAuth sign-in.");
      setOauthLoading(null);
    }
  }

  async function signInWithMagicLink(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSending(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: redirectTo },
      });
      if (otpError) throw otpError;
      setMessage("Check your email for a magic link to finish signing in.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send magic link.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {!configured ? (
        <div className="mt-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Supabase env vars are missing. Add <span className="font-mono">VITE_SUPABASE_URL</span>{" "}
          and <span className="font-mono">VITE_SUPABASE_ANON_KEY</span> (see{" "}
          <span className="font-mono">.env.example</span>).
        </div>
      ) : null}

      <div className="mt-8 space-y-3">
        <button
          type="button"
          disabled={!configured || oauthLoading != null}
          onClick={() => signInWithProvider("github")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-muted disabled:opacity-60"
        >
          {oauthLoading === "github" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Github className="h-4 w-4" />
          )}
          Continue with GitHub
        </button>
        <button
          type="button"
          disabled={!configured || oauthLoading != null}
          onClick={() => signInWithProvider("google")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-muted disabled:opacity-60"
        >
          {oauthLoading === "google" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <GoogleIcon />
          )}
          Continue with Google
        </button>
      </div>

      <div className="my-8 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
        <div className="h-px flex-1 bg-border" />
        or email
        <div className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={signInWithMagicLink} className="space-y-4">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold">Email</span>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-foreground/40"
          />
        </label>
        <button
          type="submit"
          disabled={!configured || sending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--neon-blue)] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
          Send magic link
        </button>
      </form>

      {error ? (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {message}
        </div>
      ) : null}

      <p className="mt-8 text-center text-sm text-muted-foreground">
        <Link to="/" className="underline hover:text-foreground">
          Back home
        </Link>
      </p>
    </>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M21.6 12.23c0-.68-.06-1.33-.17-1.96H12v3.71h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.33 2.98-7.27Z"
      />
      <path
        fill="currentColor"
        d="M12 22c2.7 0 4.96-.9 6.62-2.44l-3.24-2.5c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.58-4.12H3.09v2.58A10 10 0 0 0 12 22Z"
      />
      <path
        fill="currentColor"
        d="M6.42 13.9A6.01 6.01 0 0 1 6.1 12c0-.66.11-1.3.3-1.9V7.52H3.09A10 10 0 0 0 2 12c0 1.61.39 3.14 1.09 4.48l3.33-2.58Z"
      />
      <path
        fill="currentColor"
        d="M12 5.98c1.47 0 2.79.5 3.82 1.5l2.86-2.86A9.96 9.96 0 0 0 12 2a10 10 0 0 0-8.91 5.52l3.33 2.58C7.2 7.74 9.4 5.98 12 5.98Z"
      />
    </svg>
  );
}
