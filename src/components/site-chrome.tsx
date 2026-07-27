import { useQuery } from "@tanstack/react-query";
import { Link, useRouteContext, useRouterState } from "@tanstack/react-router";
import { Github, Shield } from "lucide-react";

import { getGitHubStars } from "@/lib/api/github.functions";
import { GITHUB_REPO_URL } from "@/lib/github";

function formatStarCount(stars: number) {
  return new Intl.NumberFormat("en-US").format(stars);
}

function GitHubStarsLink() {
  const { data } = useQuery({
    queryKey: ["github-stars"],
    queryFn: () => getGitHubStars(),
    staleTime: 1000 * 60 * 15,
  });

  const stars = data?.stars;

  return (
    <a
      href={GITHUB_REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted/80 px-3 py-2 text-sm font-medium text-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] ring-1 ring-sky-500/40 transition-colors hover:bg-muted"
      aria-label={
        stars != null
          ? `Star ORAI on GitHub (${formatStarCount(stars)} stars)`
          : "Star ORAI on GitHub"
      }
    >
      <Github className="h-4 w-4" />
      <span className="tabular-nums">{stars != null ? formatStarCount(stars) : "GitHub"}</span>
    </a>
  );
}

export function SiteHeader() {
  const { user } = useRouteContext({ from: "__root__" });
  const docsActive = useRouterState({
    select: (s) => s.location.pathname.startsWith("/docs"),
  });

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-foreground text-background">
            <Shield className="h-4 w-4" strokeWidth={2.5} />
          </div>
          <span className="text-lg font-bold tracking-tight">ORAI</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
          <Link
            to="/leaderboard"
            className="transition-colors hover:text-[#3b5bff]"
            activeProps={{ className: "text-foreground" }}
          >
            Leaderboard
          </Link>
          <Link
            to="/docs/motivation"
            className={`transition-colors hover:text-[#3b5bff] ${docsActive ? "text-foreground" : ""}`}
          >
            Methodology
          </Link>
          <Link
            to="/pricing"
            className="transition-colors hover:text-[#3b5bff]"
            activeProps={{ className: "text-foreground" }}
          >
            Pricing
          </Link>
          <Link
            to="/blog"
            className="transition-colors hover:text-[#3b5bff]"
            activeProps={{ className: "text-foreground" }}
          >
            Blog
          </Link>
          <Link
            to="/about"
            className="transition-colors hover:text-[#3b5bff]"
            activeProps={{ className: "text-foreground" }}
          >
            About
          </Link>
          {user ? (
            <Link
              to="/submissions"
              className="transition-colors hover:text-[#3b5bff]"
              activeProps={{ className: "text-foreground" }}
            >
              My submissions
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-3">
          <GitHubStarsLink />
          {user ? (
            <>
              <span className="hidden max-w-[10rem] truncate text-sm text-muted-foreground sm:inline">
                {user.email ?? "Signed in"}
              </span>
              <Link
                to="/logout"
                className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
              >
                Sign out
              </Link>
            </>
          ) : (
            <Link
              to="/sign-in"
              search={{ next: "/upload" }}
              className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              Sign in
            </Link>
          )}
          <Link
            to={user ? "/upload" : "/sign-in"}
            search={user ? undefined : { next: "/upload" }}
            className="inline-flex items-center rounded-md bg-[var(--neon-blue)] px-3.5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Submit your model
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-10 px-6 py-14 md:grid-cols-5">
        <div className="col-span-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-background">
              <Shield className="h-3.5 w-3.5" strokeWidth={2.5} />
            </div>
            <span className="font-bold tracking-tight">ORAI</span>
          </div>
          <p className="mt-4 max-w-sm font-pretendard text-sm text-muted-foreground">
            Independent audits for responsible AI. We score models on deception, fairness,
            sociotechnical risk, regulatory, transparency, and privacy, so you don&apos;t have to
            take anyone&apos;s word for it.
          </p>
        </div>
        <FooterCol
          title="Product"
          links={[
            ["Leaderboard", "/leaderboard"],
            ["Submit", "/upload"],
          ]}
        />
        <FooterCol
          title="Resources"
          links={[
            ["Methodology", "/docs/motivation"],
            ["Getting Started", "/docs/getting-started"],
            ["About", "/about"],
          ]}
        />
        <FooterCol
          title="Legal"
          links={[
            ["Privacy", "/about"],
            ["Terms", "/about"],
          ]}
        />
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-6 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} ORAI Audit Labs · v0.4 · public benchmark</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#3b5bff]">{title}</h4>
      <ul className="mt-3 space-y-2 font-pretendard text-sm text-muted-foreground">
        {links.map(([label, href]) => (
          <li key={label}>
            <Link to={href} className="transition-colors hover:text-foreground">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
