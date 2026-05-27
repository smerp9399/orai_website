import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/about")({
  head: () => ({
    meta: [
      { title: "About — ORAI" },
      { name: "description", content: "ORAI is an independent audit lab for responsible AI." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-20">
      <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">About</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
        We audit the AI you ship — so your users don't have to take your word for it.
      </h1>
      <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
        <p>
          ORAI is an independent lab building the public infrastructure for responsible AI.
          Anyone can submit a model. Anyone can read the scorecard. Anyone can reproduce the audit.
        </p>
        <p>
          We believe trust in AI shouldn't come from press releases. It should come from
          open methodology, signed reports, and public results — the same way we got airline
          safety, food labels, and credit ratings.
        </p>
        <p>
          We're aligned with the EU AI Act, NIST AI RMF, and ISO/IEC 42001. Our probe suite
          is open source and versioned.
        </p>
      </div>
    </div>
  );
}
