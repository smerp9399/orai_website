import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/blog")({
  head: () => ({
    meta: [
      { title: "Blog — ORAI" },
      { name: "description", content: "Updates on responsible AI audits, methodology, and probe research." },
    ],
  }),
  component: Blog,
});

function Blog() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-20">
      <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Blog</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
        Notes from the audit lab.
      </h1>
      <p className="mt-6 font-pretendard text-lg leading-relaxed text-muted-foreground">
        Research updates, methodology changes, and field notes on sociotechnical safety — coming soon.
      </p>
    </div>
  );
}
