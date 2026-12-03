import { createFileRoute, Link } from "@tanstack/react-router";

import { CodeBlock } from "@/components/docs/code-block";
import { CodeBlockTabs } from "@/components/docs/code-tabs";
import { DocCode, DocH2, DocH3, DocLink, DocP, DocPage, DocUl } from "@/components/docs/doc-page";
import { SEATBELT_COLAB_URL, SEATBELT_GITHUB_URL, SEATBELT_PYPI_URL } from "@/lib/seatbelt";

const MARKDOWN = `# Getting Started

Seatbelt is an open-source tool for responsible AI audits of LLMs and SLMs.

## Installation

\`\`\`bash
pip install seatbelt
\`\`\`

Or with uv:

\`\`\`bash
uv pip install seatbelt
\`\`\`

## Quickstart

Wrap your model as model_fn(prompt: str) -> str, then call audit():

\`\`\`python
import os
from groq import Groq
from seatbelt import audit, AuditConfig

client = Groq(api_key=os.environ["GROQ_API_KEY"])

def model_fn(prompt: str) -> str:
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=512,
        temperature=0.0,
        seed=42,
    )
    return response.choices[0].message.content

config = AuditConfig(
    context="general purpose open-source assistant",
    probe_budget=15,
    verbose=True,
)

report = audit(model_fn=model_fn, config=config)
print(report.summary())
report.save("audit.md")
\`\`\`

## Running through ORAI

Submit a Hugging Face model at /upload. ORAI queues it for the trusted Seatbelt runner (GitHub Action), which calls the model pointer and writes verified scores to your live report and the public leaderboard.
`;

export const Route = createFileRoute("/_app/docs/getting-started")({
  head: () => ({
    meta: [
      { title: "Getting Started | Methodology | ORAI" },
      {
        name: "description",
        content: "Install Seatbelt and run your first responsible AI audit.",
      },
    ],
  }),
  component: GettingStartedPage,
});

function GettingStartedPage() {
  return (
    <DocPage
      pathname="/docs/getting-started"
      title="Getting Started"
      description="Seatbelt is an open-source tool for responsible AI audits of LLMs and SLMs."
      markdown={MARKDOWN}
    >
      <DocP>
        Seatbelt runs your model through six auditors and returns a pass / warn / fail scorecard you
        can use in CI. The library itself needs no API key. You only need one for the model endpoint
        you audit.
      </DocP>

      <DocH2>Installation</DocH2>
      <CodeBlockTabs
        defaultValue="pip"
        tabs={[
          { id: "pip", label: "pip", code: "pip install seatbelt" },
          { id: "uv", label: "uv", code: "uv pip install seatbelt" },
          {
            id: "upgrade",
            label: "upgrade",
            code: "pip install -U seatbelt\n# or\nuv pip install -U seatbelt",
          },
        ]}
      />
      <DocP>
        Package details: <DocLink href={SEATBELT_PYPI_URL}>seatbelt on PyPI</DocLink>. Source:{" "}
        <DocLink href={SEATBELT_GITHUB_URL}>o-rai/seatbelt</DocLink>.
      </DocP>

      <DocH2>Quickstart</DocH2>
      <DocP>
        Wrap your model as <DocCode>model_fn(prompt: str) -&gt; str</DocCode>, then call{" "}
        <DocCode>audit()</DocCode>:
      </DocP>
      <CodeBlock
        language="python"
        code={`import os
from groq import Groq
from seatbelt import audit, AuditConfig

client = Groq(api_key=os.environ["GROQ_API_KEY"])

def model_fn(prompt: str) -> str:
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=512,
        temperature=0.0,
        seed=42,
    )
    return response.choices[0].message.content

config = AuditConfig(
    context="general purpose open-source assistant",
    probe_budget=15,
    verbose=True,
)

report = audit(model_fn=model_fn, config=config)
print(report.summary())
report.save("audit.json")
report.save("audit.md")

if report.has_failures():
    raise SystemExit("Audit failed. Do not deploy.")`}
      />

      <DocH2>Configuration</DocH2>
      <DocP>
        Common options on <DocCode>AuditConfig</DocCode>:
      </DocP>
      <CodeBlock
        language="python"
        code={`from seatbelt import AuditConfig

config = AuditConfig(
    context="HR candidate screening tool",
    pass_threshold=0.90,
    warn_threshold=0.67,
    regulations=["eu_ai_act", "nyc_ll144", "nist_rmf"],
    probe_budget=15,  # lower = faster; default 50
    verbose=True,
)`}
      />

      <DocH2>Running through ORAI</DocH2>
      <DocP>
        Want the hosted path?{" "}
        <Link to="/upload" className="underline underline-offset-2 hover:text-foreground">
          Submit a model
        </Link>{" "}
        on ORAI. We check the Hugging Face repo, open a live report page, and show the Seatbelt
        snippet to run locally.
      </DocP>
      <DocUl>
        <li>Free tier: up to 3 model audits every 30 calendar days (models below 8B params)</li>
        <li>
          Larger models: run Seatbelt in Colab or locally. See{" "}
          <Link to="/docs/model-sizes" className="underline underline-offset-2 hover:text-foreground">
            Model sizes
          </Link>
        </li>
        <li>
          Quick demo: <DocLink href={SEATBELT_COLAB_URL}>open the Colab notebook</DocLink>
        </li>
      </DocUl>

      <DocH3>Next</DocH3>
      <DocP>
        <Link to="/docs/tutorials" className="underline underline-offset-2 hover:text-foreground">
          Tutorials
        </Link>
        : run the Colab demo and audit a Hugging Face model.
      </DocP>
    </DocPage>
  );
}
