export type PostType = "release" | "brief" | "blog";

export type BlogPost = {
  slug: string;
  href: "/blog/introducing-seatbelt";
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
