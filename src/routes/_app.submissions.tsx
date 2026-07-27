import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { listMyAudits } from "@/lib/api/audit.functions";

export const Route = createFileRoute("/_app/submissions")({
  beforeLoad: ({ context }) => {
    if (!context.user) {
      throw redirect({ to: "/sign-in", search: { next: "/submissions" } });
    }
  },
  loader: async () => {
    const audits = await listMyAudits();
    return { audits };
  },
  head: () => ({
    meta: [
      { title: "My submissions — ORAI" },
      { name: "description", content: "Your ORAI audit submission history." },
    ],
  }),
  component: SubmissionsPage,
});

function SubmissionsPage() {
  const { audits } = Route.useLoaderData();

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 font-pretendard">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            Account
          </p>
          <h1 className="mt-2 font-sans text-3xl font-bold tracking-tight md:text-4xl">
            My submissions
          </h1>
          <p className="mt-2 text-muted-foreground">
            Every model you&apos;ve submitted for an ORAI audit, newest first.
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 rounded-md bg-[var(--neon-blue)] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          New submission <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {audits.length === 0 ? (
        <div className="mt-10 rounded-xl border border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">No submissions yet.</p>
          <Link to="/upload" className="mt-4 inline-flex text-sm font-medium underline">
            Submit your first model
          </Link>
        </div>
      ) : (
        <div className="mt-10 overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Model</th>
                <th className="hidden px-4 py-3 sm:table-cell">Org</th>
                <th className="px-4 py-3">Status</th>
                <th className="hidden px-4 py-3 md:table-cell">Visibility</th>
                <th className="px-4 py-3">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {audits.map((audit) => (
                <tr key={audit.id} className="border-b border-border last:border-b-0">
                  <td className="px-4 py-3">
                    <Link
                      to="/audit/$id"
                      params={{ id: audit.reportCode ?? audit.id }}
                      className="font-semibold hover:underline"
                    >
                      {audit.modelName}
                    </Link>
                    {audit.reportCode ? (
                      <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                        {audit.reportCode}
                      </div>
                    ) : null}
                    {audit.hfRepo ? (
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {audit.hfRepo}
                      </div>
                    ) : null}
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                    {audit.organization}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide">
                      {audit.status.replaceAll("_", " ")}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 capitalize text-muted-foreground md:table-cell">
                    {audit.visibility}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(audit.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
