import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { getBlogPost } from "@/lib/blog-posts";
import articleHtml from "@/content/blog/best-free-responsible-ai-tools-2026.html?raw";

import "@/styles/blog-seatbelt.css";

const post = getBlogPost("best-free-responsible-ai-tools-2026")!;

export const Route = createFileRoute(
  "/_app/blog/best-free-responsible-ai-tools-2026",
)({
  head: () => ({
    meta: [
      { title: `${post.title} · ORAI` },
      { name: "description", content: post.description },
      { property: "og:type", content: "article" },
      { property: "og:title", content: post.title },
      { property: "og:description", content: post.description },
      { property: "og:url", content: post.ogUrl },
      ...(post.ogImage
        ? [
            {
              property: "og:image",
              content: `https://www.tryorai.com${post.ogImage}`,
            },
            { name: "twitter:card", content: "summary_large_image" },
            {
              name: "twitter:image",
              content: `https://www.tryorai.com${post.ogImage}`,
            },
          ]
        : [{ name: "twitter:card", content: "summary" }]),
      { name: "twitter:title", content: post.title },
      { name: "twitter:description", content: post.description },
    ],
    links: [{ rel: "canonical", href: post.ogUrl }],
  }),
  component: BestFreeToolsPost,
});

function BestFreeToolsPost() {
  useEffect(() => {
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(
        ".blog-article .toc-sidebar a[href^='#']",
      ),
    );
    if (!links.length) return;

    const ids = links
      .map((a) => a.getAttribute("href")?.slice(1))
      .filter((id): id is string => Boolean(id));

    const headings = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!headings.length) return;

    const setActive = () => {
      const offset = 120;
      let current = headings[0]?.id ?? "";
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= offset) current = h.id;
      }
      links.forEach((link) => {
        const on = link.getAttribute("href") === `#${current}`;
        link.classList.toggle("is-active", on);
      });
    };

    setActive();
    window.addEventListener("scroll", setActive, { passive: true });
    return () => window.removeEventListener("scroll", setActive);
  }, []);

  return (
    <div
      className="blog-article"
      dangerouslySetInnerHTML={{ __html: articleHtml }}
    />
  );
}
