import { Link } from "@tanstack/react-router";
import { Shield } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-foreground text-background">
            <Shield className="h-4 w-4" strokeWidth={2.5} />
          </div>
          <span className="text-lg font-bold tracking-tight">ORAI</span>
          <span className="ml-1 hidden rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:inline">
            Audit
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
          <Link to="/models" className="transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
            Models
          </Link>
          <Link to="/leaderboard" className="transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
            Leaderboard
          </Link>
          <Link to="/docs" className="transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
            Methodology
          </Link>
          <Link to="/about" className="transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/upload" className="hidden rounded-md border border-border px-3.5 py-2 text-sm font-medium transition-colors hover:bg-muted sm:inline-flex">
            Sign in
          </Link>
          <Link
            to="/upload"
            className="inline-flex items-center rounded-md bg-foreground px-3.5 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90"
          >
            Submit model
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-border">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-10 px-6 py-14 md:grid-cols-5">
        <div className="col-span-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-background">
              <Shield className="h-3.5 w-3.5" strokeWidth={2.5} />
            </div>
            <span className="font-bold tracking-tight">ORAI</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Independent audits for responsible AI. Score your model on safety, fairness, robustness, transparency and privacy.
          </p>
        </div>
        <FooterCol title="Product" links={[["Models", "/models"], ["Leaderboard", "/leaderboard"], ["Submit", "/upload"]]} />
        <FooterCol title="Resources" links={[["Methodology", "/docs"], ["About", "/about"]]} />
        <FooterCol title="Legal" links={[["Privacy", "/about"], ["Terms", "/about"]]} />
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-6 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} ORAI Audit Labs</span>
          <span className="font-mono">v0.4 · public benchmark</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">{title}</h4>
      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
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
