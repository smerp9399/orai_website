export type PostType = "release" | "brief" | "blog";

export type BlogPost = {
  slug: string;
  href:
    | "/blog/introducing-seatbelt"
    | "/blog/best-free-responsible-ai-tools-2026"
    | "/blog/best-paid-responsible-ai-tools-2026"
    | "/blog/irai-2026-best-paper";
  date: string;
  type: PostType;
  title: string;
  subtitle: string;
  description: string;
  ogUrl: string;
  ogImage?: string;
};

/** Union of published post paths for typed Link targets. */
export type BlogPostHref = BlogPost["href"];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "irai-2026-best-paper",
    href: "/blog/irai-2026-best-paper",
    date: "Dec 2 2026",
    type: "blog",
    title: "oRAI wins Best Paper at IEEE International Responsible AI Conference",
    subtitle:
      "Seatbelt was accepted to IEEE IRAI 2026 in Melbourne and received the Best Paper Award in AI Assurance.",
    description:
      "Seatbelt was accepted to IEEE IRAI 2026 in Melbourne and received the Best Paper Award in AI Assurance, a peer-reviewed judgment that the method is sound and state of the art.",
    ogUrl: "https://www.tryorai.com/blog/irai-2026-best-paper",
    ogImage: "/blog/irai-2026-best-paper/certificate.jpg",
  },
  {
    slug: "best-paid-responsible-ai-tools-2026",
    href: "/blog/best-paid-responsible-ai-tools-2026",
    date: "Aug 9 2026",
    type: "blog",
    title: "Best Paid Responsible AI Tools 2026",
    subtitle:
      "Best paid responsible-AI audit & governance tools, ranked: Orai, BABL AI, Credo AI, Holistic AI — pricing, pros/cons, and which to buy first.",
    description:
      "Best paid responsible-AI audit & governance tools, ranked: Orai, BABL AI, Credo AI, Holistic AI: pricing, pros/cons, and which to buy first.",
    ogUrl: "https://www.tryorai.com/blog/best-paid-responsible-ai-tools-2026",
    ogImage: "/blog/best-paid-responsible-ai-tools-2026/hero.jpg",
  },
  {
    slug: "best-free-responsible-ai-tools-2026",
    href: "/blog/best-free-responsible-ai-tools-2026",
    date: "Jul 29 2026",
    type: "blog",
    title: "Best Free Responsible AI Tools 2026",
    subtitle:
      "Best free responsible-AI testing tools, ranked: Seatbelt, Inspect Petri, Stanford HELM, AILuminate & which to run first.",
    description:
      "Best free responsible-AI testing tools, ranked: Seatbelt, Inspect Petri, Stanford HELM, AILuminate & which to run first.",
    ogUrl: "https://www.tryorai.com/blog/best-free-responsible-ai-tools-2026",
    ogImage: "/blog/best-free-responsible-ai-tools-2026/hero.jpg",
  },
  {
    slug: "introducing-seatbelt",
    href: "/blog/introducing-seatbelt",
    date: "Jul 28 2026",
    type: "release",
    title: "Introducing Seatbelt: An open-source responsible AI evaluation tool",
    subtitle:
      "Orai's open-source library for auditing LLMs across six responsible-AI dimensions, scoring PASS/WARN/FAIL against the EU AI Act and NIST AI RMF.",
    description:
      "Seatbelt is orai's open-source library for auditing LLMs across six responsible-AI dimensions, scoring PASS/WARN/FAIL against the EU AI Act and NIST AI RMF.",
    ogUrl: "https://www.tryorai.com/blog/introducing-seatbelt",
    ogImage: "/blog/introducing-seatbelt/hero.jpg",
  },
];

export function getBlogPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
