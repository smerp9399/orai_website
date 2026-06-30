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
        Future: Responsible AI as the norm.
      </h1>
      <blockquote className="team-quote font-pretendard mt-8">
                <p>
                  <span className="team-quote__mark" aria-hidden>
                    &ldquo;
                  </span>
                  Social biases don't disappear when you put them in a model. They scale. And the people who are 
        burdened by them are almost never the people in the room when the system gets built.
                  <span className="team-quote__mark" aria-hidden>
                    &rdquo;
                  </span>
                </p>
              </blockquote>
      <div className="font-pretendard mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
        <p>
        ORAI is an independent organization dedicated to building the public infrastructure for responsible AI.
        We started with a simple observation: AI models are benchmarked on performance constantly. But almost nobody was testing what those models actually do to people. 
        Who do they quietly fail? Whose voice can't they hear? 
        </p>
        <p>
        That question, drawn from a public health training in population-level harm assessment, became the foundation for everything we build.
        Trust in AI should come from open methodology, signed reports, and reproducible results: the same way we got airline safety ratings, 
        food labels, and credit scores. 
        </p>
        <p>
        Compliance is the floor. Sustainability is the ceiling.
        </p>
        <p>
          We're aligned with the EU AI Act, NIST AI RMF, and ISO/IEC 42001. Our probe suite
          is open source and versioned.
        </p>
      </div>
    </div>
  );
}
