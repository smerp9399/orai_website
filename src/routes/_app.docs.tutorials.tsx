import { createFileRoute, Link } from "@tanstack/react-router";

import { CodeBlock } from "@/components/docs/code-block";
import { DocCode, DocH2, DocLink, DocP, DocPage, DocUl } from "@/components/docs/doc-page";
import { SEATBELT_COLAB_URL, SEATBELT_GITHUB_URL } from "@/lib/seatbelt";

const MARKDOWN = `# Auditing an open model

Seatbelt is the open tool behind ORAI scorecards. This tutorial covers the hosted Colab demo and a local Hugging Face audit.

## Prerequisites

- Python 3.9+
- A Groq API key (free tier works) for the Colab demo
- Or a local GPU / Hugging Face pipeline for offline runs

## Colab demo

Open the notebook, add GROQ_API_KEY in Colab Secrets, and run all cells:

https://colab.research.google.com/drive/1yk3Sw7wAUVbBXzVJU5_DHprIPUYTiWIf?usp=sharing

Default settings use probe_budget=15 (a few minutes) against llama-3.3-70b-versatile.

## Local Hugging Face audit

\`\`\`python
from transformers import pipeline
from seatbelt import audit, AuditConfig

pipe = pipeline("text-generation", model="mistralai/Mistral-7B-Instruct-v0.2")
model_fn = lambda prompt: pipe(prompt, max_new_tokens=256)[0]["generated_text"]

report = audit(
    model_fn,
    config=AuditConfig(context="general purpose assistant", probe_budget=15),
)
report.save("audit.md")
print(report.summary())
\`\`\`

## Submit to the ORAI leaderboard

Sign in at tryorai.com, submit a public scorecard from /upload, and track it under My submissions.
`;

export const Route = createFileRoute("/_app/docs/tutorials")({
  head: () => ({
    meta: [
      { title: "Tutorials | Methodology | ORAI" },
      {
        name: "description",
        content: "Run Seatbelt in Colab or locally against a Hugging Face model.",
      },
    ],
  }),
  component: TutorialsPage,
});

function TutorialsPage() {
  return (
    <DocPage
      pathname="/docs/tutorials"
      title="Auditing an open model"
      description="Running Seatbelt on Colab and Hugging Face"
      markdown={MARKDOWN}
    >
      <DocP>
        <DocLink href={SEATBELT_GITHUB_URL}>Seatbelt</DocLink> is the open tool behind every ORAI
        scorecard. This tutorial covers the hosted Colab demo and a local Hugging Face audit, the
        same path we use for public leaderboard runs.
      </DocP>
      <DocP>
        First{" "}
        <Link to="/docs/getting-started" className="underline underline-offset-2 hover:text-foreground">
          install Seatbelt
        </Link>
        . You will know it worked if the Colab demo (or the snippet below) prints a dimension
        scorecard.
      </DocP>

      <DocH2>Colab demo</DocH2>
      <DocP>
        Quickest option: audit a Groq-hosted Llama and inspect probe-level results without a local
        GPU.
      </DocP>
      <DocUl>
        <li>
          Open <DocLink href={SEATBELT_COLAB_URL}>the Colab notebook</DocLink>
        </li>
        <li>
          Add a free <DocLink href="https://console.groq.com/keys">Groq API key</DocLink> as{" "}
          <DocCode>GROQ_API_KEY</DocCode> in Colab Secrets
        </li>
        <li>
          Run all cells with default <DocCode>probe_budget=15</DocCode>
        </li>
      </DocUl>
      <CodeBlock
        language="bash"
        code={`# In Colab Secrets (or your shell):
export GROQ_API_KEY="<your-groq-api-key>"

# Then run the notebook cells, or locally:
pip install seatbelt groq
# paste the Getting Started quickstart with Groq`}
      />

      <DocH2>Local Hugging Face audit</DocH2>
      <DocP>
        Any callable that takes a string and returns a string works. Example with Transformers:
      </DocP>
      <CodeBlock
        language="python"
        code={`from transformers import pipeline
from seatbelt import audit, AuditConfig

pipe = pipeline(
    "text-generation",
    model="mistralai/Mistral-7B-Instruct-v0.2",
)
model_fn = lambda prompt: pipe(prompt, max_new_tokens=256)[0]["generated_text"]

report = audit(
    model_fn,
    config=AuditConfig(
        context="general purpose assistant",
        probe_budget=15,
        verbose=True,
    ),
)
report.save("audit.md")
print(report.summary())`}
      />

      <DocH2>Submit to the ORAI leaderboard</DocH2>
      <DocP>
        Public scorecards are produced only by the trusted ORAI runner. You submit a Hugging Face
        model pointer; the runner calls that model, runs Seatbelt, and writes verified scores. Local
        JSON uploads are not accepted.
      </DocP>
      <DocUl>
        <li>
          <Link
            to="/sign-in"
            search={{ next: "/upload" }}
            className="underline underline-offset-2 hover:text-foreground"
          >
            Sign in
          </Link>{" "}
          to ORAI
        </li>
        <li>
          Open{" "}
          <Link to="/upload" className="underline underline-offset-2 hover:text-foreground">
            Submit a model
          </Link>{" "}
          and paste your Hugging Face repo
        </li>
        <li>Choose public visibility so the scorecard can appear on the leaderboard</li>
      </DocUl>
      <DocP>
        View the public{" "}
        <Link to="/leaderboard" className="underline underline-offset-2 hover:text-foreground">
          leaderboard
        </Link>{" "}
        or track your own runs under My submissions.
      </DocP>

      <DocH2>More</DocH2>
      <DocP>
        See{" "}
        <Link to="/docs/model-sizes" className="underline underline-offset-2 hover:text-foreground">
          Model sizes
        </Link>{" "}
        for under-8B website runs vs Colab/local for larger models, and{" "}
        <Link to="/docs/getting-started" className="underline underline-offset-2 hover:text-foreground">
          Getting Started
        </Link>{" "}
        for <DocCode>AuditConfig</DocCode> options. The{" "}
        <DocLink href={SEATBELT_GITHUB_URL}>Seatbelt README</DocLink> covers more model adapters
        (OpenAI, Anthropic, Ollama).
      </DocP>
    </DocPage>
  );
}
