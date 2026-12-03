import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import { DimensionBitsPanel } from "@/components/dimension-bits-panel";
import { HomeLeaderboardPreview } from "@/components/home-leaderboard-preview";
import { ScrollNeonStars } from "@/components/scroll-neon-stars";
import { TypewriterText } from "@/components/typewriter-text";

import profilePhoto from "@/assets/profile.png";
import { CONTACT_MAILTO } from "@/lib/contact";
import { SITE_OG_IMAGE } from "@/lib/seatbelt";
import { listVerifiedLeaderboard } from "@/lib/api/audit.functions";
import { auditToLeaderboardEntry, type LeaderboardEntry } from "@/lib/leaderboard-data";

export const Route = createFileRoute("/_app/")({
  loader: async () => {
    try {
      const verified = await listVerifiedLeaderboard();
      const entries = verified
        .map(auditToLeaderboardEntry)
        .filter((entry): entry is LeaderboardEntry => entry != null);
      return { leaderboardPreview: entries };
    } catch {
      return { leaderboardPreview: [] as LeaderboardEntry[] };
    }
  },
  head: () => ({
    meta: [
      { title: "orai: Responsible AI benchmarks for every model" },
      {
        name: "description",
        content:
          "Independent responsible-AI audits across deception, sociotech bias, regulatory compliance, transparency, privacy, and safety.",
      },
      { property: "og:title", content: "ORAI, Responsible AI audits" },
      {
        property: "og:description",
        content: "Signed scorecards your users, customers, and regulators can verify.",
      },
      { property: "og:image", content: SITE_OG_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: SITE_OG_IMAGE },
    ],
  }),
  component: Home,
});

function Home() {
  const { leaderboardPreview } = Route.useLoaderData();
  const [heroTyped, setHeroTyped] = useState(false);
  const onHeroComplete = useCallback(() => setHeroTyped(true), []);

  return (
    <div className="home-alt-bg relative bg-white">
      <ScrollNeonStars />

      <div className="relative z-0">
      {/* HERO */}
      <section className="relative overflow-hidden bg-white" data-star-milestone>
        <div className="relative mx-auto max-w-6xl px-6 pb-24 pt-16 md:px-12 md:pt-20">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
            <Link
              to="/upload"
              className="mb-12 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              New: EU AI Act compliance preset v1.2, try it on your next audit →
            </Link>

            <h1 className="text-2xl sm:text-3xl md:text-4xl">
              <TypewriterText
                text="KEEP AI SAFE"
                speed={85}
                arcade
                onComplete={onHeroComplete}
              />
            </h1>

            <div
              className={`mt-10 max-w-2xl space-y-6 font-pretendard text-sm leading-relaxed text-foreground/80 md:text-base ${
                heroTyped ? "hero-subtext-enter" : "opacity-0"
              }`}
            >
              <p>
                We measure fairness, safety, privacy, and transparency with open-source research,
                and we treat sociotechnical harm as part of the score, not an afterthought.
              </p>
              <p>Built for how models are actually used, and for the people they affect.</p>
            </div>

            <div
              className={`mt-10 flex flex-wrap items-center justify-center gap-3 transition-opacity duration-700 ${
                heroTyped ? "opacity-100" : "opacity-0"
              }`}
            >
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 rounded-md bg-[var(--neon-blue)] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Submit a model <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/leaderboard"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-white px-5 py-3 text-sm font-semibold transition-colors hover:bg-muted/30"
              >
                View leaderboard <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW WE SCORE */}
      <section className="score-section mx-auto max-w-7xl bg-white px-6 py-24" data-star-milestone>
        <div className="score-section-content">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">01 · How we score</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
              Six dimensions. Tested for people.
            </h2>
            <p className="mt-4 max-w-2xl font-pretendard text-muted-foreground">
              A pass counts as full credit, a warn as half, and a fail as none. Each dimension is
              the average of its probes. The headline score is the average of the six dimensions.
              90% or higher passes. From 67% up to 90% is a warning. Rows still under review stay
              out of the average. Every score is reproducible and tied to a published methodology.
            </p>
          </div>

          <DimensionBitsPanel />

          <Link
            to="/docs/motivation"
            className="mt-10 inline-flex text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Read the methodology →
          </Link>
        </div>
      </section>

      {/* WORKFLOW */}
      <section className="bg-white" data-star-milestone>
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="score-section-content">
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">02 · Workflow</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
              From submission to public leaderboard in an hour.
            </h2>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  n: "01",
                  t: "Submit",
                  d: "Connect your Hugging Face repo, an S3 bucket, or upload directly. Include model cards and evaluation datasets if you have them.",
                },
                {
                  n: "02",
                  t: "Audit",
                  d: "We run 14,000+ probes across all six dimensions, including adversarial tests, bias probes, leakage checks, and more.",
                },
                {
                  n: "03",
                  t: "Publish",
                  d: "You get a signed PDF report, an embeddable trust badge, and a public scorecard anyone can verify, with the evidence behind each score.",
                },
              ].map((s) => (
                <div key={s.n} className="rounded-xl border border-border bg-white p-6">
                  <div className="font-mono text-xs text-muted-foreground">{s.n}</div>
                  <h3 className="mt-2 font-display text-[10px] uppercase tracking-wide">{s.t}</h3>
                  <p className="mt-2 font-pretendard text-sm leading-relaxed text-muted-foreground">{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* RECENTLY AUDITED */}
      <section className="mx-auto max-w-7xl bg-white px-6 py-24" data-star-milestone>
        <div className="score-section-content">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">03 · Recently audited</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Recent verified audits.
            </h2>
          </div>

          <HomeLeaderboardPreview entries={leaderboardPreview} />
        </div>
      </section>

      {/* CONTACT */}
      <section className="mx-auto max-w-7xl bg-white px-6 pb-8" data-star-milestone>
        <div className="score-section-content">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">04 · Contact us</p>

          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
            Ship AI your team and your users can stand behind.
          </h2>

          <div className="mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
            <div className="flex h-full flex-col rounded-xl border border-border bg-white p-6 md:p-8">
              <h3 className="font-display text-sm uppercase tracking-wide">Free</h3>
              <p className="mt-4 font-pretendard text-sm leading-relaxed text-muted-foreground">
                Kick off your AI safety model evaluation. No credit card required for models below 8B
                param.
              </p>
              <ul className="mt-5 space-y-2 font-pretendard text-sm text-muted-foreground">
                {[
                  "Up to 3 model audits every 30 calendar days",
                  "Free for tech enthusiasts who want to test Responsible AI on their models",
                ].map((t) => (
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
              <h3 className="font-display text-sm uppercase tracking-wide">Enterprise</h3>
              <p className="mt-4 font-pretendard text-sm leading-relaxed text-muted-foreground">
                A signed responsible-AI report for organizations preparing to ship, with regulatory
                presets for the EU AI Act, NYC Local Law 144, and more.
              </p>
              <ul className="mt-5 space-y-2 font-pretendard text-sm text-muted-foreground">
                {[
                  "For organizations and teams that need to ship AI safely",
                  "Reproducible reports signed by AI Engineers",
                  "Customizable regulatory compliance presets with NY Local Law 144, EU AI Act, and more",
                ].map((t) => (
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
      </section>

      {/* ABOUT THE TEAM */}
      <section className="bg-white py-16" data-star-milestone>
        <div className="mx-auto max-w-7xl px-6">
          <div className="score-section-content">
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">05 · About us</p>

            <div className="mt-10 flex max-w-4xl flex-col items-center gap-10 md:flex-row md:items-center md:gap-14">
              <div className="team-profile-cutout shrink-0">
                <img
                  src={profilePhoto}
                  alt="ORAI founder"
                  className="team-profile-cutout__image"
                />
              </div>

              <blockquote className="team-quote font-pretendard">
                <p>
                  <span className="team-quote__mark" aria-hidden>
                    &ldquo;
                  </span>
                  Social biases don&apos;t disappear when you put them in an AI model. They scale.
                  <span className="italic">That&apos;s why I started ORAI.</span>
                  <span className="team-quote__mark" aria-hidden>
                    &rdquo;
                  </span>
                </p>
                <footer className="mt-4 text-right text-sm">
                  <span className="block">Michelle Lee, MPH, MS</span>
                  <span className="mt-1 block italic">Founding Engineer</span>
                </footer>
              </blockquote>
            </div>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
