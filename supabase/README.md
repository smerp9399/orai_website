# Supabase setup (Phase 1)

1. Create a project at [supabase.com](https://supabase.com).
2. **Authentication → Providers**
   - Enable **Email** (magic link).
   - Enable **GitHub** and **Google**, and set each provider’s callback URL to the value Supabase shows (usually `https://<project-ref>.supabase.co/auth/v1/callback`).
3. **Authentication → URL Configuration**
   - Site URL: `https://www.tryorai.com`
   - Redirect URLs (exact):
     - `https://www.tryorai.com/auth/callback`
     - `https://tryorai.com/auth/callback` (optional, if apex is used)
   - Magic links must redirect to `/auth/callback`. If that URL isn’t allowlisted,
     Supabase falls back to Site URL (`/`) and sign-in fails with `otp_expired`
     after a reused/expired click.
4. Run migrations in the SQL editor (in order):
   - [`migrations/001_audits.sql`](./migrations/001_audits.sql)
   - [`migrations/002_verified_runner.sql`](./migrations/002_verified_runner.sql)
   - [`migrations/003_report_codes.sql`](./migrations/003_report_codes.sql)
     (profiles + human report IDs like `1-2026-07-1`)
   - [`migrations/004_seed_frontier_audits.sql`](./migrations/004_seed_frontier_audits.sql)
     (verified frontier model scorecards from local Seatbelt runs; requires at least one signed-in user)
5. Copy env vars into `.env.local` (see [`.env.example`](../.env.example)) and into Vercel.
6. For the trusted leaderboard runner, follow [`../runners/README.md`](../runners/README.md)
   (GitHub Action secrets + `RUNNER_SECRET` / dispatch token on Vercel).
