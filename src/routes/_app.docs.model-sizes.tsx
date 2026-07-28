import { createFileRoute, Link } from "@tanstack/react-router";

import { CodeBlock } from "@/components/docs/code-block";
import { DocCode, DocH2, DocLink, DocP, DocPage, DocUl } from "@/components/docs/doc-page";
import { CONTACT_MAILTO } from "@/lib/contact";
import { SEATBELT_COLAB_URL, SEATBELT_GITHUB_URL, SEATBELT_PYPI_URL } from "@/lib/seatbelt";

const MARKDOWN = `# Model sizes

How to run Seatbelt on Hugging Face models under 8B, and on larger models locally or in Colab.

## Under 8B: free website path

Submit a public Hugging Face pointer at /upload. ORAI's trusted runner audits it (up to 3 audits every 30 calendar days). Verified public runs can appear on the leaderboard.

## 8B and larger: run Seatbelt yourself

Use Colab, a local GPU, or an API-hosted endpoint. Self-run reports do not auto-post to the public leaderboard.

## Leaderboard

Leaderboard entries come only from the trusted ORAI runner (free path for small HF models, or Enterprise for larger models).
`;

export const Route = createFileRoute("/_app/docs/model-sizes")({
  head: () => ({
    meta: [
      { title: "Model sizes | Methodology | ORAI" },
      {
        name: "description",
        content:
          "Run Seatbelt on Hugging Face models under 8B via ORAI, or locally and in Colab for larger models. Leaderboard rules for each path.",
      },
    ],
  }),
  component: ModelSizesPage,
});

function ModelSizesPage() {
  return (
    <DocPage
      pathname="/docs/model-sizes"
      title="Model sizes"
      description="Where to run Seatbelt for small Hugging Face models vs larger ones, and what can appear on the leaderboard."
      markdown={MARKDOWN}
    >
      <DocP>
        Run Seatbelt yourself outside the free website runner when your model is too large for that
        path. The free web path is for models under 8B params (up to 3 audits every 30 calendar
        days).
      </DocP>

      <DocH2>Under 8B: Hugging Face on the website</DocH2>
      <DocP>
        For smaller open models, submit a public Hugging Face repo on ORAI. We queue the trusted
        Seatbelt runner against that pointer, write verified scores to your live report, and list
        public runs on the leaderboard after verification.
      </DocP>
      <DocUl>
        <li>
          <Link to="/upload" className="underline underline-offset-2 hover:text-foreground">
            Submit a model
          </Link>{" "}
          with a Hugging Face pointer and public visibility
        </li>
        <li>Free tier: models under 8B params, up to 3 audits every 30 calendar days</li>
        <li>Verified public scorecards can appear on the leaderboard</li>
      </DocUl>

      <DocH2>8B and larger: Colab, local GPU, or API</DocH2>
      <DocP>
        Larger weights usually will not finish on the free website runner. Install Seatbelt and wrap
        your model as <DocCode>model_fn(prompt) -&gt; str</DocCode>, then call{" "}
        <DocCode>audit()</DocCode>.
      </DocP>

      <DocP>
        <strong className="text-foreground">API-hosted models (easiest).</strong> Point{" "}
        <DocCode>model_fn</DocCode> at Groq, OpenAI, Anthropic, Hugging Face Inference, or a similar
        endpoint. The{" "}
        <DocLink href={SEATBELT_COLAB_URL}>Colab demo</DocLink> does this against Llama 70B via Groq
        with <DocCode>probe_budget=15</DocCode>.
      </DocP>
      <CodeBlock
        language="bash"
        code={`pip install seatbelt
# Then wrap your API client as model_fn(prompt) -> str
# See Getting Started for a Groq example`}
      />

      <DocP>
        <strong className="text-foreground">Local / your own GPU.</strong> Same Seatbelt call, but
        point <DocCode>model_fn</DocCode> at a Transformers, vLLM, or Ollama pipeline that can load
        the larger weights.
      </DocP>
      <CodeBlock
        language="python"
        code={`from transformers import pipeline
from seatbelt import audit, AuditConfig

pipe = pipeline("text-generation", model="your-org/your-large-model")
model_fn = lambda prompt: pipe(prompt, max_new_tokens=256)[0]["generated_text"]

report = audit(
    model_fn,
    config=AuditConfig(context="general purpose assistant", probe_budget=15),
)
report.save("audit.md")
print(report.summary())`}
      />

      <DocP>
        Package: <DocLink href={SEATBELT_PYPI_URL}>seatbelt on PyPI</DocLink>. Source and adapters:{" "}
        <DocLink href={SEATBELT_GITHUB_URL}>o-rai/seatbelt</DocLink>.
      </DocP>

      <DocH2>ORAI Enterprise for large models</DocH2>
      <DocP>
        For a verified ORAI report or scorecard on a model greater than 7B, use Enterprise (from
        $1,500~ per report). ORAI runs Seatbelt on the trusted runner so the result can be signed
        and, when public, eligible for the leaderboard.
      </DocP>
      <DocP>
        If you want to add your own model (greater than 7B) to the leaderboard but do not need an
        Enterprise plan,{" "}
        <a href={CONTACT_MAILTO} className="underline underline-offset-2 hover:text-foreground">
          reach out to us
        </a>
        . We can talk through options.
      </DocP>
      <DocP>
        See{" "}
        <Link to="/pricing" className="underline underline-offset-2 hover:text-foreground">
          Pricing
        </Link>{" "}
        for Free and Enterprise details.
      </DocP>

      <DocH2>Can large models appear on the leaderboard?</DocH2>
      <DocP>
        <strong className="text-foreground">Not from a self-run Colab or local audit.</strong> Those
        runs use the same probes and give you a local report (<DocCode>audit.md</DocCode> / JSON),
        but they do not auto-post to the public leaderboard. Uploaded JSON is never accepted, to
        avoid contamination.
      </DocP>
      <DocP>
        Leaderboard entries come only from the trusted ORAI runner: the free website path for
        Hugging Face models under 8B, Enterprise for larger models, or by arrangement if you{" "}
        <a href={CONTACT_MAILTO} className="underline underline-offset-2 hover:text-foreground">
          contact us
        </a>{" "}
        about listing a model greater than 7B without an Enterprise plan.
      </DocP>

      <DocH2>Next</DocH2>
      <DocP>
        <Link to="/docs/getting-started" className="underline underline-offset-2 hover:text-foreground">
          Getting Started
        </Link>
        : install Seatbelt.{" "}
        <Link to="/docs/tutorials" className="underline underline-offset-2 hover:text-foreground">
          Tutorials
        </Link>
        : Colab demo and a local Hugging Face example.
      </DocP>
    </DocPage>
  );
}
