export type DocsNavItem = {
  title: string;
  href: "/docs/motivation" | "/docs/getting-started" | "/docs/tutorials" | "/docs/model-sizes";
  section?: string;
};

export const DOCS_NAV: DocsNavItem[] = [
  { title: "Motivation", href: "/docs/motivation" },
  { title: "Getting Started", href: "/docs/getting-started" },
  { title: "Tutorials", href: "/docs/tutorials", section: "Tutorials" },
  { title: "Model sizes", href: "/docs/model-sizes", section: "Tutorials" },
];

export function docsSectionForPath(pathname: string) {
  const item = DOCS_NAV.find((entry) => pathname === entry.href || pathname.startsWith(`${entry.href}/`));
  return item?.section ?? "Methodology";
}
