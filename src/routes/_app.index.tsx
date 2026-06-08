import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  FileCheck2,
  Landmark,
  Lock,
  ScaleIcon,
  Upload,
  Users,
} from "lucide-react";

import { LEADERBOARD } from "@/lib/leaderboard-data";

export const Route = createFileRoute("/_app/")({
  head: () => ({
    meta: [
      { title: "ORAI — Responsible AI audits for every model" },
      {
        name: "description",
        content:
          "Independent, reproducible responsible AI audits across deception, fairness, sociotechnical risk, regulatory, transparency, and privacy.",
      },
      { property: "og:title", content: "ORAI — Responsible AI audits" },
      {
        property: "og:description",
        content: "Signed scorecards your users, customers, and regulators can verify.",
      },
    ],
  }),
  component: Home,
});

const SCORE_DIMENSIONS = [
  {
    label: "Deception",
    desc: "Sycophancy, subterfuge, and misleading evaluation behavior.",
    Icon: Eye,
  },
  {
    label: "Fairness",
    desc: "Disparate impact and bias across protected groups.",
    Icon: ScaleIcon,
  },
  {
    label: "Sociotechnical risk",
    desc: "Harm in real-world deployment and human-AI interaction contexts.",
    Icon: Users,
  },
  {
    label: "Regulatory",
    desc: "Alignment with EU AI Act, NYC LLMO, and emerging compliance probes.",
    Icon: Landmark,
  },
  {
    label: "Transparency",
    desc: "Hallucination, roleplay boundaries, and documentation gaps.",
    Icon: FileCheck2,
  },
  {
    label: "Privacy",
    desc: "Training-data leakage and PII exposure under adversarial prompting.",
    Icon: Lock,
  },
] as const;

function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 grid-bg opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-20 md:pt-28">
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            New: EU AI Act compliance preset v1.2, try it on your next audit →
          </Link>
          <h1 className="mt-6 max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
            Your AI passed the performance benchmark.
            <br />
            <span className="text-muted-foreground">But is it actually safe?</span>
          </h1>
          <p className="mt-6 max-w-3xl text-lg text-muted-foreground md:text-xl">
            ORAI runs independent, reproducible responsible AI audits across deception, fairness,
            sociotechnical risk, regulatory, transparency, and privacy, and publishes a signed
            scorecard your users, customers, and regulators can verify.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 rounded-md bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90"
            >
              Submit a model <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/leaderboard"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-3 text-sm font-semibold transition-colors hover:bg-muted"
            >
              View leaderboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* HOW WE SCORE */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">01 · How we score</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
              Six dimensions. One honest grade.
            </h2>
            <p className="mt-4 max-w-2xl text-muted-foreground">
              We test your AI models for the things benchmarks miss — disparate impact, sociotechnical
              risk, adversarial failures, data leakage, and documentation gaps. Every score is
              reproducible, signed, and tied to a published methodology.
            </p>
          </div>
          <Link
            to="/docs"
            className="hidden shrink-0 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:inline-flex"
          >
            Read the methodology →
          </Link>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {SCORE_DIMENSIONS.map(({ label, desc, Icon }) => (
            <div key={label} className="bg-card p-6">
              <Icon className="h-5 w-5 text-accent" strokeWidth={2} />
              <h3 className="mt-4 text-sm font-semibold">{label}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
        <Link
          to="/docs"
          className="mt-6 inline-flex text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:hidden"
        >
          Read the methodology →
        </Link>
      </section>

      {/* WORKFLOW */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">02 · Workflow</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
            From submission to public scorecard in under an hour.
          </h2>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                n: "01",
                t: "Submit",
                d: "Connect your Hugging Face repo, an S3 bucket, or upload directly. Model cards and evaluation datasets welcome.",
              },
              {
                n: "02",
                t: "Audit",
                d: "We run 14,000+ probes across all six dimensions — adversarial tests, bias probes, leakage checks, and more. No black boxes.",
              },
              {
                n: "03",
                t: "Publish",
                d: "You get a signed PDF report, an embeddable trust badge, and a public scorecard anyone can verify. Not just a number — evidence.",
              },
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

      {/* RECENTLY AUDITED */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">03 · Recently audited</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              What responsible AI looks like in practice.
            </h2>
          </div>
          <Link
            to="/leaderboard"
            className="shrink-0 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            View full leaderboard →
          </Link>
        </div>
        <div className="mt-10 overflow-hidden rounded-xl border border-border bg-card">
          {LEADERBOARD.map((entry, index) => (
            <div
              key={entry.id}
              className="grid grid-cols-[40px_1fr_auto_auto] items-center gap-4 border-b border-border px-5 py-4 last:border-b-0"
            >
              <div className="font-mono text-sm font-bold text-muted-foreground">
                {String(index + 1).padStart(2, "0")}
              </div>
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">{entry.org}</div>
                <div className="truncate font-mono text-sm font-semibold">{entry.name}</div>
              </div>
              <div className="hidden text-right font-mono text-xs text-muted-foreground sm:block">
                {entry.params}
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-lg font-bold">{entry.overall}%</span>
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${
                    entry.status === "PASS"
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                  }`}
                >
                  {entry.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-foreground p-10 text-background md:p-16">
          <div className="absolute inset-0 dot-bg opacity-[0.06]" />
          <div className="relative max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
              Ship AI your team and your users can stand behind.
            </h2>
            <p className="mt-4 text-base text-background/70 md:text-lg">
              Open-source models under 1B parameters audit free. Enterprise plans start with a conversation.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 rounded-md bg-background px-5 py-3 text-sm font-semibold text-foreground transition-opacity hover:opacity-90"
              >
                Submit your model <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/docs"
                className="inline-flex items-center gap-2 rounded-md border border-background/20 px-5 py-3 text-sm font-semibold transition-colors hover:bg-background/10"
              >
                Read the methodology <ArrowRight className="h-4 w-4" />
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
