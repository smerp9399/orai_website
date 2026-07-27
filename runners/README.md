# Trusted Seatbelt runner (pointer + Action)

Leaderboard scores are produced only by this runner. Users submit a Hugging Face
model pointer on the website; they never upload JSON scorecards.

## One-time setup

1. Run SQL migrations in Supabase (including `002_verified_runner.sql`).
2. On Vercel (website), set:
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RUNNER_SECRET` (long random string)
   - `GITHUB_DISPATCH_TOKEN` (PAT with `repo` scope to trigger workflows)
   - `GITHUB_DISPATCH_REPO` = `o-rai/orai_website`
3. In the **canonical** GitHub repo [`o-rai/orai_website`](https://github.com/o-rai/orai_website)
   → Settings → Secrets and variables → Actions, set:
   - `ORAI_API_BASE` = `https://www.tryorai.com` (no trailing slash)
   - `RUNNER_SECRET` = same value as Vercel
   - `HF_TOKEN` = Hugging Face token (needed for Inference API / gated models)
4. Enable Actions. The workflow runs on:
   - `repository_dispatch` when a user submits an HF model
   - schedule every 30 minutes (backstop)
   - manual `workflow_dispatch`

## Flow

1. User signs in and submits `org/model` (public = leaderboard eligible).
2. Website inserts `audits` row with `status=queued` and dispatches the Action.
3. Action claims the job via `POST /api/runner/claim` (Bearer `RUNNER_SECRET`).
4. Action runs Seatbelt **locally on the Action runner** (`SEATBELT_BACKEND=local`),
   which works for small public HF models that are not on Inference Providers.
5. Action posts `POST /api/runner/complete` with the Seatbelt report JSON.
6. Website stores scores with `verified_at` / `verified_by`. Leaderboard reads only those rows.

## Local dry run

```bash
export ORAI_API_BASE=http://localhost:8080
export RUNNER_SECRET=dev-secret
export HF_TOKEN=hf_...
export AUDIT_ID=<queued-uuid>
export SEATBELT_BACKEND=local
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -r runners/requirements.txt
python runners/run_audit.py
```

To use Hugging Face Inference Providers instead (only if the model is deployed there):

```bash
export SEATBELT_BACKEND=inference
```
