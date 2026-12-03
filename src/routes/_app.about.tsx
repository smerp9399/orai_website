import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/about")({
  head: () => ({
    meta: [
      { title: "About, ORAI" },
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
        oRAI: Open Responsible AI. Making responsible AI ordinary.
      </h1>
      <blockquote className="team-quote font-pretendard mt-8">
        <p>
          <span className="team-quote__mark" aria-hidden>
            &ldquo;
          </span>
          Social biases don&apos;t disappear when you put them in a model. They scale. And the people
          who are burdened by them are almost never the people in the room when the system gets
          built.
          <span className="team-quote__mark" aria-hidden>
            &rdquo;
          </span>
        </p>
      </blockquote>
      <div className="font-pretendard mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
        <p>
          oRAI is an independent lab that builds public tools for responsible AI. We started with a
          simple observation: AI models are benchmarked on performance constantly. Almost nobody was
          testing what those models actually do to people. Who do they quietly fail? Whose voice
          can&apos;t they hear?
        </p>
        <p>
          That question came from public health training in population-level harm assessment. Trust
          in AI should come from open methodology, signed reports, and reproducible results, the
          same way we got airline safety ratings, food labels, and credit scores.
        </p>
        <p>Compliance is the minimum. Keeping people safe is the point.</p>
        <p>
          We follow the EU AI Act, NIST AI RMF, and ISO/IEC 42001. Our probe set is open source and
          versioned.
        </p>
      </div>

      <section className="mt-14">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Team</p>
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {[
            { name: "Michelle Lee, MPH, MS", role: "Founding Engineer" },
            { name: "Jiwon Bae, MS", role: "Contributor" },
          ].map((person) => (
            <li key={person.name} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <span className="font-pretendard text-lg text-foreground">{person.name}</span>
              <span className="font-pretendard text-sm italic text-muted-foreground">{person.role}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
