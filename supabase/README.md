# Supabase setup (Phase 1)

1. Create a project at [supabase.com](https://supabase.com).
2. **Authentication → Providers**
   - Enable **Email** (magic link).
   - Enable **GitHub** and **Google**, and set each provider’s callback URL to the value Supabase shows (usually `https://<project-ref>.supabase.co/auth/v1/callback`).
3. **Authentication → URL Configuration**
   - Site URL: `https://www.tryorai.com`
   - Redirect URLs:
     - `http://localhost:3000/auth/callback`
     - `http://localhost:5173/auth/callback`
     - `https://www.tryorai.com/auth/callback`
     - `https://*-<team>.vercel.app/auth/callback` (optional previews)
4. Run [`migrations/001_audits.sql`](./migrations/001_audits.sql) in the SQL editor.
5. Copy env vars into `.env.local` (see [`.env.example`](../.env.example)) and into Vercel.
