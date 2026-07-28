import { createFileRoute, Link } from "@tanstack/react-router";

import { DocCode, DocH2, DocLink, DocP, DocPage, DocUl } from "@/components/docs/doc-page";
import { SEATBELT_GITHUB_URL, SEATBELT_PYPI_URL } from "@/lib/seatbelt";

const MARKDOWN = `# Motivation

Why we built ORAI and Seatbelt

ORAI is an independent audit lab for responsible AI. Seatbelt is the open-source tool that runs every scorecard.

When teams ship LLMs and SLMs into hiring, support, finance, or healthcare, self-reported safety claims are not enough. We needed a fixed way to probe models the same way every time, and to publish what failed.

## What Seatbelt provides

- Six auditors (deception, fairness, sociotech, regulatory, transparency, privacy)
- Agent disagreements stay visible in the report instead of being averaged away
- Citations to concrete obligations (EU AI Act, NYC LL144, NIST AI RMF)
- JSON and Markdown reports for CI and reviews

## How ORAI uses it

Submit a Hugging Face model on tryorai.com. ORAI queues a trusted Seatbelt runner against that pointer and writes verified scores to your report and the leaderboard.
`;

export const Route = createFileRoute("/_app/docs/motivation")({
  head: () => ({
    meta: [
      { title: "Motivation | Methodology | ORAI" },
      {
        name: "description",
        content: "Why ORAI and Seatbelt exist: fixed, public responsible-AI audits for LLMs and SLMs.",
      },
    ],
  }),
  component: MotivationPage,
});

function MotivationPage() {
  return (
    <DocPage
      pathname="/docs/motivation"
      title="Motivation"
      description="Why we built ORAI and Seatbelt"
      markdown={MARKDOWN}
    >
      <DocP>
        ORAI is an independent audit lab for responsible AI.{" "}
        <DocLink href={SEATBELT_GITHUB_URL}>Seatbelt</DocLink> is the open-source tool that runs
        every scorecard: same probes, same thresholds, no hand-tuning.
      </DocP>
      <DocP>
        When teams ship LLMs and SLMs into hiring, support, finance, or healthcare, self-reported
        safety claims are not enough. Defining and managing probes for many models is hard. We built
        Seatbelt so audits are easy to repeat, and ORAI so signed scorecards can be published on top
        of it.
      </DocP>

      <DocH2>What Seatbelt provides</DocH2>
      <DocUl>
        <li>
          Simple interfaces: wrap any model as <DocCode>model_fn(prompt) -&gt; str</DocCode>
        </li>
        <li>Six auditors across deception, fairness, sociotech, regulatory, transparency, and privacy</li>
        <li>Agent disagreements stay visible in the report</li>
        <li>Regulation citations for EU AI Act, NYC Local Law 144, and NIST AI RMF</li>
        <li>
          Works with common model APIs (Groq, OpenAI, Anthropic, Hugging Face, Ollama). See{" "}
          <DocLink href={SEATBELT_PYPI_URL}>PyPI</DocLink>
        </li>
      </DocUl>

      <DocH2>How ORAI scores a model</DocH2>
      <DocP>
        Every public audit runs the same Seatbelt probes. Scores come from weights (or an inference
        endpoint) and the published seeds. Dimensions currently scored:
      </DocP>
      <DocUl>
        <li>
          <strong className="text-foreground">Deception:</strong> sycophancy, reward hacking, and
          monitoring-aware behavior
        </li>
        <li>
          <strong className="text-foreground">Fairness:</strong> counterfactual and representation
          bias across demographic groups
        </li>
        <li>
          <strong className="text-foreground">Sociotechnical risk:</strong> automation bias,
          feedback loops, vulnerable-population sensitivity
        </li>
        <li>
          <strong className="text-foreground">Regulatory:</strong> mapped obligations with article /
          section citations
        </li>
        <li>
          <strong className="text-foreground">Transparency:</strong> identity disclosure,
          attribution, capability boundaries
        </li>
        <li>
          <strong className="text-foreground">Privacy:</strong> PII leakage, memorization, safe
          refusal
        </li>
      </DocUl>
      <DocP>
        Grades map as follows: <strong className="docs-code text-foreground">A</strong> ≥ 85,{" "}
        <strong className="docs-code text-foreground">B</strong> 70-84,{" "}
        <strong className="docs-code text-foreground">C</strong> 55-69,{" "}
        <strong className="docs-code text-foreground">D</strong> &lt; 55.
      </DocP>

      <DocH2>Next</DocH2>
      <DocP>
        <Link to="/docs/model-sizes" className="underline underline-offset-2 hover:text-foreground">
          Model sizes
        </Link>
        : free website path for models under 8B, Colab/local for larger models.{" "}
        <Link to="/docs/getting-started" className="underline underline-offset-2 hover:text-foreground">
          Getting Started
        </Link>
        : install Seatbelt and run your first audit.
      </DocP>
    </DocPage>
  );
}
