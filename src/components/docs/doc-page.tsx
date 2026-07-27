import { Link } from "@tanstack/react-router";

import { docsSectionForPath } from "@/lib/docs-nav";

import { CopyButton } from "./copy-button";

export function DocPage({
  pathname,
  title,
  description,
  markdown,
  children,
}: {
  pathname: string;
  title: string;
  description?: string;
  markdown: string;
  children: React.ReactNode;
}) {
  const section = docsSectionForPath(pathname);

  return (
    <article className="min-w-0 max-w-3xl pb-20">
      <div className="mb-6 flex flex-wrap items-center gap-2 font-pretendard text-sm text-muted-foreground">
        <Link to="/docs/motivation" className="hover:text-foreground">
          Methodology
        </Link>
        <span aria-hidden>/</span>
        <span className="text-foreground">{section === "Methodology" ? title : section}</span>
      </div>

      <p className="font-display text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
        {section}
      </p>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <h1 className="font-sans text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        <CopyButton text={markdown} label="Copy Markdown" className="shrink-0 font-pretendard" />
      </div>

      {description ? (
        <p className="mt-3 font-sans text-base text-muted-foreground md:text-lg">{description}</p>
      ) : null}

      <div className="docs-prose mt-8 font-pretendard text-[15px] leading-7 text-foreground/90">
        {children}
      </div>
    </article>
  );
}

export function DocH2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-10 scroll-mt-24 font-pretendard text-2xl font-semibold tracking-tight">
      {children}
    </h2>
  );
}

export function DocH3({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-8 scroll-mt-24 font-pretendard text-lg font-semibold tracking-tight">
      {children}
    </h3>
  );
}

export function DocP({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 font-pretendard text-muted-foreground [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-foreground">
      {children}
    </p>
  );
}

export function DocUl({ children }: { children: React.ReactNode }) {
  return (
    <ul className="mt-4 list-disc space-y-2 pl-5 font-pretendard text-muted-foreground">{children}</ul>
  );
}

export function DocLink({ href, children }: { href: string; children: React.ReactNode }) {
  if (href.startsWith("/")) {
    return (
      <Link to={href} className="underline underline-offset-2 hover:text-foreground">
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2 hover:text-foreground"
    >
      {children}
    </a>
  );
}

export function DocCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="docs-code rounded bg-muted px-1.5 py-0.5 text-[13px]">{children}</code>
  );
}
