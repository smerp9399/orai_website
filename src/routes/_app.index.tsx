import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, ScaleIcon, Sparkles, Lock, FileCheck2, Upload, CheckCircle2 } from "lucide-react";
import { ModelGrid } from "@/components/model-card";
import { MODELS, DIMENSIONS } from "@/lib/models-data";

export const Route = createFileRoute("/_app/")({
  head: () => ({
    meta: [
      { title: "ORAI — Responsible AI audits for every model" },
      { name: "description", content: "Upload your model, get an independent audit on safety, fairness, robustness, transparency and privacy. Public scorecards for trusted AI." },
      { property: "og:title", content: "ORAI — Responsible AI audits" },
      { property: "og:description", content: "Independent scorecards for AI models. Trusted, public, reproducible." },
    ],
  }),
  component: Home,
});

function Home() {
  const featured = MODELS.slice(0, 6);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 grid-bg opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-20 md:pt-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            New: EU AI Act compliance preset v1.2
          </div>
          <h1 className="mt-6 max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
            Responsible AI,
            <br />
            <span className="text-muted-foreground">independently audited.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">
            ORAI scores the models you ship — across safety, fairness, robustness, transparency
            and privacy. Upload a model, get a public scorecard, build trust.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 rounded-md bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90"
            >
              <Upload className="h-4 w-4" /> Submit a model
            </Link>
            <Link
              to="/models"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-3 text-sm font-semibold transition-colors hover:bg-muted"
            >
              Browse audited models <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* stat strip */}
          <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-4">
            <Stat k="4,820" v="Models audited" />
            <Stat k="312" v="Organizations" />
            <Stat k="5" v="Risk dimensions" />
            <Stat k="100%" v="Reproducible reports" />
          </div>
        </div>
      </section>

      {/* DIMENSIONS */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">01 · How we score</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
              Five dimensions. One transparent grade.
            </h2>
          </div>
          <Link to="/docs" className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:inline-flex">
            Read methodology →
          </Link>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-5">
          {DIMENSIONS.map((d, i) => {
            const Icon = [ShieldCheck, ScaleIcon, Sparkles, FileCheck2, Lock][i];
            return (
              <div key={d.key} className="bg-card p-6">
                <Icon className="h-5 w-5 text-accent" strokeWidth={2} />
                <h3 className="mt-4 text-sm font-semibold">{d.label}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{d.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">02 · Workflow</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
            From upload to public scorecard in under an hour.
          </h2>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { n: "01", t: "Submit", d: "Push weights from Hugging Face, an S3 bucket, or upload directly. Datasets and model cards welcome." },
              { n: "02", t: "Audit", d: "We run 14,000+ probes across the five dimensions, including adversarial, bias, and leakage tests." },
              { n: "03", t: "Publish", d: "Get a signed report, an embeddable badge, and a public scorecard your users can verify." },
            ].map((s) => (
              <div key={s.n} className="rounded-xl border border-border bg-card p-6">
                <div className="font-mono text-xs text-muted-foreground">{s.n}</div>
                <h3 className="mt-3 text-lg font-semibold tracking-tight">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED MODELS */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">03 · Recently audited</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">Latest scorecards</h2>
          </div>
          <Link to="/models" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            See all models →
          </Link>
        </div>
        <div className="mt-10">
          <ModelGrid items={featured} />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-foreground p-10 text-background md:p-16">
          <div className="absolute inset-0 dot-bg opacity-[0.06]" />
          <div className="relative max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
              Ship AI your users can trust.
            </h2>
            <p className="mt-4 text-base text-background/70 md:text-lg">
              Free for open-source projects under 1B parameters. Enterprise audits start at the team plan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/upload" className="inline-flex items-center gap-2 rounded-md bg-background px-5 py-3 text-sm font-semibold text-foreground transition-opacity hover:opacity-90">
                Submit your model <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/docs" className="inline-flex items-center gap-2 rounded-md border border-background/20 px-5 py-3 text-sm font-semibold transition-colors hover:bg-background/10">
                Read the methodology
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-background/60">
              {["Reproducible reports", "Signed scorecards", "EU AI Act mapping", "NIST RMF aligned"].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="bg-card p-6">
      <div className="font-mono text-3xl font-bold tracking-tight">{k}</div>
      <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{v}</div>
    </div>
  );
}
