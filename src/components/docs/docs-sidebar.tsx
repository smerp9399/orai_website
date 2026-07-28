import { Link, useRouterState } from "@tanstack/react-router";
import { ExternalLink, Github, Search } from "lucide-react";

import { DOCS_NAV } from "@/lib/docs-nav";
import { GITHUB_REPO_URL } from "@/lib/github";
import { SEATBELT_PYPI_URL } from "@/lib/seatbelt";

export function DocsSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="flex w-full flex-col border-b border-border md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:w-64 md:shrink-0 md:border-b-0 md:border-r md:border-border">
      <div className="flex min-h-0 flex-1 flex-col px-4 py-5 md:px-5">
        <div className="mb-4">
          <p className="font-sans text-lg font-bold tracking-tight">orai</p>
          <p className="mt-1 font-display text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            Methodology · v0.4
          </p>
        </div>

        <label className="relative mb-5 block font-pretendard">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search"
            disabled
            className="w-full rounded-md border border-border bg-muted/40 py-2 pl-8 pr-14 text-sm text-muted-foreground outline-none"
            aria-label="Search docs (coming soon)"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border bg-background px-1.5 py-0.5 font-pretendard text-[10px] text-muted-foreground">
            ⌘K
          </kbd>
        </label>

        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto">
          <div className="mb-3 flex flex-wrap gap-x-3 gap-y-1 font-pretendard text-sm text-muted-foreground">
            <span className="font-medium text-foreground">docs</span>
            <a
              href={SEATBELT_PYPI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground"
            >
              pypi <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground"
            >
              github <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {DOCS_NAV.map((item, index) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const prevSection = index > 0 ? DOCS_NAV[index - 1].section : undefined;
            const showSection =
              item.section && item.section !== "Methodology" && item.section !== prevSection;
            return (
              <div key={item.href}>
                {showSection ? (
                  <p className="mb-1 mt-4 px-2 font-display text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                    {item.section}
                  </p>
                ) : null}
                <Link
                  to={item.href}
                  className={`block rounded-md px-2 py-2 font-sans text-sm transition-colors ${
                    item.section === "Tutorials" ? "pl-4" : ""
                  } ${
                    active
                      ? "bg-foreground/5 font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  {item.title}
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Seatbelt on GitHub"
          >
            <Github className="h-4 w-4" />
          </a>
        </div>
      </div>
    </aside>
  );
}
