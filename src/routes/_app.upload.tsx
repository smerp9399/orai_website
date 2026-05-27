import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Upload as UploadIcon, FileCode2, Lock } from "lucide-react";

export const Route = createFileRoute("/_app/upload")({
  head: () => ({
    meta: [
      { title: "Submit a model — ORAI" },
      { name: "description", content: "Submit your AI model for an independent responsible AI audit." },
    ],
  }),
  component: UploadPage,
});

function UploadPage() {
  const [source, setSource] = useState<"hf" | "s3" | "file">("hf");
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight">Submission received</h1>
        <p className="mt-3 text-muted-foreground">
          Your model is queued. The full audit usually completes within 45 minutes.
          We'll email you when the public scorecard is ready.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="mt-8 rounded-md border border-border bg-card px-5 py-2.5 text-sm font-semibold hover:bg-muted"
        >
          Submit another model
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">New submission</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Submit a model for audit</h1>
      <p className="mt-3 text-muted-foreground">
        Free for open-source projects under 1B parameters. All submissions are scored on the same public probe suite.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(true);
        }}
        className="mt-10 space-y-8 rounded-2xl border border-border bg-card p-7"
      >
        <Field label="Model name" hint="The display name shown on your scorecard.">
          <input required placeholder="e.g. Atlas-7B-Instruct" className="orai-input" />
        </Field>

        <Field label="Organization" hint="Your team or namespace.">
          <input required placeholder="e.g. northstar-labs" className="orai-input" />
        </Field>

        <Field label="Primary task">
          <select className="orai-input">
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
          <Field label="Hugging Face repo">
            <input placeholder="organization/model-name" className="orai-input font-mono" />
          </Field>
        )}
        {source === "s3" && (
          <Field label="S3 signed URL">
            <input placeholder="https://s3.amazonaws.com/…" className="orai-input font-mono" />
          </Field>
        )}
        {source === "file" && (
          <Field label="Model file" hint="Drag and drop, or browse.">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 px-6 py-10 text-center transition-colors hover:bg-muted">
              <UploadIcon className="h-6 w-6 text-muted-foreground" />
              <span className="mt-3 text-sm font-medium">Click to select or drop a file</span>
              <span className="mt-1 text-xs text-muted-foreground">Up to 25GB · .safetensors, .bin, .gguf</span>
              <input type="file" className="hidden" />
            </label>
          </Field>
        )}

        <Field label="Audit preset">
          <select className="orai-input">
            <option>Standard (all 5 dimensions)</option>
            <option>EU AI Act — high-risk preset</option>
            <option>NIST AI RMF</option>
            <option>Healthcare — HIPAA-aware</option>
          </select>
        </Field>

        <Field label="Visibility">
          <div className="flex gap-3">
            <label className="flex flex-1 cursor-pointer items-start gap-3 rounded-lg border border-border p-4 has-[:checked]:border-foreground has-[:checked]:bg-foreground/5">
              <input type="radio" name="vis" defaultChecked className="mt-1" />
              <div>
                <div className="text-sm font-semibold">Public scorecard</div>
                <div className="text-xs text-muted-foreground">Listed in the catalog and leaderboard.</div>
              </div>
            </label>
            <label className="flex flex-1 cursor-pointer items-start gap-3 rounded-lg border border-border p-4 has-[:checked]:border-foreground has-[:checked]:bg-foreground/5">
              <input type="radio" name="vis" className="mt-1" />
              <div>
                <div className="text-sm font-semibold">Private (Team)</div>
                <div className="text-xs text-muted-foreground">Shareable via link only.</div>
              </div>
            </label>
          </div>
        </Field>

        <div className="flex items-center justify-between gap-4 border-t border-border pt-6">
          <p className="text-xs text-muted-foreground">
            By submitting, you confirm you have rights to audit this model.
          </p>
          <button type="submit" className="rounded-md bg-foreground px-5 py-2.5 text-sm font-semibold text-background hover:opacity-90">
            Start audit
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

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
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
