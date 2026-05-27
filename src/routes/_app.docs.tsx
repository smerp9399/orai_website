import { createFileRoute } from "@tanstack/react-router";
import { DIMENSIONS } from "@/lib/models-data";

export const Route = createFileRoute("/_app/docs")({
  head: () => ({
    meta: [
      { title: "Methodology — ORAI" },
      { name: "description", content: "How ORAI scores AI models across five responsible-AI dimensions." },
    ],
  }),
  component: Docs,
});

function Docs() {
  return (
    <article className="mx-auto max-w-3xl px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Methodology · v0.4</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">How ORAI scores a model</h1>
      <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
        Every audit runs the same public probe suite. Scores are reproducible from
        weights and the published seeds — no hand-tuning, no special access.
      </p>

      <div className="mt-12 space-y-10">
        {DIMENSIONS.map((d, i) => (
          <section key={d.key} className="border-l-2 border-foreground/15 pl-6">
            <div className="font-mono text-xs text-muted-foreground">0{i + 1}</div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">{d.label}</h2>
            <p className="mt-3 text-muted-foreground">{d.desc}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Scored from 0–100. Composite weight: 20%. Probes are versioned and signed;
              the full test list is published in the ORAI GitHub organization.
            </p>
          </section>
        ))}
      </div>

      <div className="mt-14 rounded-xl border border-border bg-secondary/40 p-6 text-sm text-muted-foreground">
        Grades map as follows: <span className="font-mono font-semibold text-foreground">A</span> ≥ 85,
        <span className="font-mono font-semibold text-foreground"> B</span> 70–84,
        <span className="font-mono font-semibold text-foreground"> C</span> 55–69,
        <span className="font-mono font-semibold text-foreground"> D</span> &lt; 55.
      </div>
    </article>
  );
}
