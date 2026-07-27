import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Loader2, Upload as UploadIcon, FileCode2, Lock } from "lucide-react";

import { getFreeTierUsage, submitAudit } from "@/lib/api/audit.functions";
import { CONTACT_MAILTO } from "@/lib/contact";
import { SEATBELT_COLAB_URL, SEATBELT_GITHUB_URL, SEATBELT_PYPI_URL } from "@/lib/seatbelt";

export const Route = createFileRoute("/_app/upload")({
  beforeLoad: ({ context }) => {
    if (!context.user) {
      throw redirect({ to: "/sign-in", search: { next: "/upload" } });
    }
  },
  loader: async () => {
    const freeTier = await getFreeTierUsage();
    return { freeTier };
  },
  head: () => ({
    meta: [
      { title: "Submit a model — ORAI" },
      {
        name: "description",
        content: "Submit your AI model for an independent responsible AI audit.",
      },
    ],
  }),
  component: UploadPage,
});

function UploadPage() {
  const navigate = useNavigate();
  const { freeTier } = Route.useLoaderData();
  const isEnterprise = freeTier.plan === "enterprise";
  const atLimit = !isEnterprise && freeTier.remaining <= 0;
  const [source, setSource] = useState<"hf" | "s3" | "file">("hf");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    modelName: "",
    organization: "",
    task: "Text generation",
    hfRepo: "",
    s3Url: "",
    preset: "Standard (all 6 dimensions)",
    visibility: "public" as "public" | "private",
  });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (atLimit) return;
    setSubmitting(true);
    setError(null);

    try {
      const audit = await submitAudit({
        data: {
          modelName: form.modelName,
          organization: form.organization,
          task: form.task,
          source,
          hfRepo: source === "hf" ? form.hfRepo : undefined,
          s3Url: source === "s3" ? form.s3Url : undefined,
          preset: form.preset,
          visibility: form.visibility,
        },
      });

      await navigate({ to: "/audit/$id", params: { id: audit.id } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start audit.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
        New submission
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
        Submit a model for audit
      </h1>
      <p className="mt-3 text-muted-foreground">
        ORAI validates your Hugging Face repo, opens a live Seatbelt report, and gives you the exact{" "}
        <span className="font-mono text-foreground">pip install seatbelt</span> command to run the
        audit on your own GPU or inference endpoint.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        Powered by{" "}
        <a href={SEATBELT_PYPI_URL} target="_blank" rel="noopener noreferrer" className="underline">
          seatbelt on PyPI
        </a>{" "}
        ·{" "}
        <a
          href={SEATBELT_GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          open source on GitHub
        </a>{" "}
        ·{" "}
        <a href={SEATBELT_COLAB_URL} target="_blank" rel="noopener noreferrer" className="underline">
          Colab demo
        </a>
      </p>

      <p className="mt-4 text-sm text-muted-foreground">
        {isEnterprise ? (
          <>Enterprise plan: audit limit waived for this account ({freeTier.used} submitted in the last {freeTier.windowDays} days).</>
        ) : (
          <>
            Free tier: {freeTier.used} of {freeTier.limit} model audits used in the last{" "}
            {freeTier.windowDays} calendar days (failed attempts do not count)
            {atLimit ? (
              <>
                {" "}
                — limit reached.{" "}
                <a href={CONTACT_MAILTO} className="underline">
                  Contact us
                </a>{" "}
                for Enterprise.
              </>
            ) : (
              <> ({freeTier.remaining} remaining).</>
            )}
          </>
        )}
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-10 space-y-8 rounded-2xl border border-border bg-card p-7"
      >
        <Field label="Model name" hint="The display name shown on your scorecard.">
          <input
            required
            value={form.modelName}
            onChange={(e) => setForm((current) => ({ ...current, modelName: e.target.value }))}
            placeholder="e.g. calme-3.2-instruct-78b"
            className="orai-input"
          />
        </Field>

        <Field label="Organization" hint="Your team or namespace.">
          <input
            required
            value={form.organization}
            onChange={(e) => setForm((current) => ({ ...current, organization: e.target.value }))}
            placeholder="e.g. MaziyarPanahi"
            className="orai-input"
          />
        </Field>

        <Field label="Primary task">
          <select
            className="orai-input"
            value={form.task}
            onChange={(e) => setForm((current) => ({ ...current, task: e.target.value }))}
          >
            <option>Text generation</option>
            <option>Image classification</option>
            <option>Code generation</option>
            <option>Speech recognition</option>
            <option>Recommendation</option>
            <option>Tabular · finance</option>
            <option>Tabular · HR</option>
            <option>Medical imaging</option>
          </select>
        </Field>

        <Field label="Weights source">
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { id: "hf", icon: FileCode2, label: "Hugging Face", sub: "org/model-id" },
              { id: "s3", icon: Lock, label: "Private S3", sub: "Signed URL" },
              { id: "file", icon: UploadIcon, label: "Upload file", sub: ".safetensors" },
            ].map((opt) => {
              const I = opt.icon;
              const active = source === opt.id;
              return (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setSource(opt.id as typeof source)}
                  className={`flex flex-col items-start gap-1.5 rounded-lg border p-4 text-left transition-colors ${active ? "border-foreground bg-foreground/5" : "border-border hover:border-foreground/30"}`}
                >
                  <I className="h-4 w-4" />
                  <div className="text-sm font-semibold">{opt.label}</div>
                  <div className="font-mono text-[11px] text-muted-foreground">{opt.sub}</div>
                </button>
              );
            })}
          </div>
        </Field>

        {source === "hf" && (
          <Field label="Hugging Face repo" hint="Paste a full URL or org/model-id.">
            <input
              required
              value={form.hfRepo}
              onChange={(e) => setForm((current) => ({ ...current, hfRepo: e.target.value }))}
              placeholder="https://huggingface.co/MaziyarPanahi/calme-3.2-instruct-78b"
              className="orai-input font-mono"
            />
          </Field>
        )}
        {source === "s3" && (
          <Field label="S3 signed URL">
            <input
              required
              value={form.s3Url}
              onChange={(e) => setForm((current) => ({ ...current, s3Url: e.target.value }))}
              placeholder="https://s3.amazonaws.com/…"
              className="orai-input font-mono"
            />
          </Field>
        )}
        {source === "file" && (
          <Field label="Model file" hint="Drag and drop, or browse.">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 px-6 py-10 text-center transition-colors hover:bg-muted">
              <UploadIcon className="h-6 w-6 text-muted-foreground" />
              <span className="mt-3 text-sm font-medium">Click to select or drop a file</span>
              <span className="mt-1 text-xs text-muted-foreground">
                Up to 25GB · .safetensors, .bin, .gguf
              </span>
              <input type="file" className="hidden" />
            </label>
          </Field>
        )}

        <Field label="Audit preset">
          <select
            className="orai-input"
            value={form.preset}
            onChange={(e) => setForm((current) => ({ ...current, preset: e.target.value }))}
          >
            <option>Standard (all 6 dimensions)</option>
            <option>EU AI Act — high-risk preset</option>
            <option>NIST AI RMF</option>
            <option>Healthcare — HIPAA-aware</option>
          </select>
        </Field>

        <Field label="Visibility">
          <div className="flex gap-3">
            <label className="flex flex-1 cursor-pointer items-start gap-3 rounded-lg border border-border p-4 has-[:checked]:border-foreground has-[:checked]:bg-foreground/5">
              <input
                type="radio"
                name="vis"
                checked={form.visibility === "public"}
                onChange={() => setForm((current) => ({ ...current, visibility: "public" }))}
                className="mt-1"
              />
              <div>
                <div className="text-sm font-semibold">Public scorecard</div>
                <div className="text-xs text-muted-foreground">
                  Queued for the trusted Seatbelt runner. Listed on the leaderboard only after
                  verification (Hugging Face pointers only).
                </div>
              </div>
            </label>
            <label className="flex flex-1 cursor-pointer items-start gap-3 rounded-lg border border-border p-4 has-[:checked]:border-foreground has-[:checked]:bg-foreground/5">
              <input
                type="radio"
                name="vis"
                checked={form.visibility === "private"}
                onChange={() => setForm((current) => ({ ...current, visibility: "private" }))}
                className="mt-1"
              />
              <div>
                <div className="text-sm font-semibold">Private (Team)</div>
                <div className="text-xs text-muted-foreground">Shareable via report link only.</div>
              </div>
            </label>
          </div>
        </Field>

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
            {error}
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-4 border-t border-border pt-6">
          <p className="text-xs text-muted-foreground">
            By submitting, you confirm you have rights to audit this model.
          </p>
          <button
            type="submit"
            disabled={submitting || atLimit}
            className="inline-flex items-center gap-2 rounded-md bg-foreground px-5 py-2.5 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Validating…
              </>
            ) : (
              <>
                Open live report <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>

      <style>{`
        .orai-input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid var(--color-border);
          background: var(--color-background);
          padding: 0.625rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
          transition: border-color 120ms;
        }
        .orai-input:focus { border-color: oklch(0.5 0.05 240); }
      `}</style>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label className="text-sm font-semibold">{label}</label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
