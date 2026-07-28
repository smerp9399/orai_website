import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { CONTACT_MAILTO } from "@/lib/contact";

const FREE_PERKS = [
  "Up to 3 model audits every 30 calendar days",
  "Free for developers, PMs, and tech enthusiasts who want to test Responsible AI on their models",
] as const;

const ENTERPRISE_PERKS = [
  "Reproducible reports",
  "Signed scorecards by AI Engineers",
  "Compliant with NY Local Law 144, EU AI Act, and many more",
] as const;

export const Route = createFileRoute("/_app/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing, ORAI" },
      {
        name: "description",
        content:
          "Free AI safety evaluations for models below 8B parameters, up to 3 audits every 30 calendar days. Enterprise plans start from $1,500~ per report.",
      },
    ],
  }),
  component: Pricing,
});

function Pricing() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-20 font-pretendard">
      <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Pricing</p>
      <h1 className="mt-3 font-sans text-4xl font-bold tracking-tight md:text-5xl">
        Ship AI your team and your users can stand behind.
      </h1>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="flex h-full flex-col rounded-xl border border-border bg-white p-6 md:p-8">
          <h2 className="font-display text-sm uppercase tracking-wide">Free</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Kick off your AI safety model evaluation. No credit card required for models below 8B
            param. Built for developers who want to test responsible AI benchmarks on their LLMs and
            SLMs.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
            {FREE_PERKS.map((t) => (
              <li key={t} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--neon-blue)]" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <Link
              to="/upload"
              className="inline-flex items-center gap-2.5 rounded-md bg-[var(--neon-blue)] px-6 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Start for Free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="flex h-full flex-col rounded-xl border border-border bg-white p-6 md:p-8">
          <h2 className="font-display text-sm uppercase tracking-wide">Enterprise</h2>
          <p className="mt-2 text-3xl font-bold tracking-tight">
            $1,500~
            <span className="ml-1 text-base font-normal text-muted-foreground">/ report</span>
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Reduce regulatory risks with responsible AI reports. More security and support options.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
            {ENTERPRISE_PERKS.map((t) => (
              <li key={t} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--neon-blue)]" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <a
              href={CONTACT_MAILTO}
              className="inline-flex items-center gap-2.5 rounded-md bg-foreground px-6 py-3.5 text-sm font-semibold text-background transition-opacity hover:opacity-90"
            >
              Contact us <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
