import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { getBlogPost } from "@/lib/blog-posts";
import articleHtml from "@/content/blog/introducing-seatbelt.html?raw";

import "@/styles/blog-seatbelt.css";

const post = getBlogPost("introducing-seatbelt")!;

export const Route = createFileRoute("/_app/blog/introducing-seatbelt")({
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
  component: IntroducingSeatbeltPost,
});

function IntroducingSeatbeltPost() {
  useEffect(() => {
    // Progressive enhancement: animate chart bars once on scroll into view.
    const bars = document.querySelectorAll<HTMLElement>("#chart-rows .chart-bar");
    const container = document.getElementById("chart-rows");
    if (!bars.length || !container) return;

    const finalWidths = new Map<string, string>();
    bars.forEach((bar) => finalWidths.set(bar.id, bar.style.width));

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        bars.forEach((bar) => {
          bar.style.width = "0%";
        });
        Array.from(bars).forEach((bar, i) => {
          window.setTimeout(() => {
            bar.style.width = finalWidths.get(bar.id) ?? bar.style.width;
          }, i * 80);
        });
        obs.disconnect();
      });
    });
    obs.observe(container);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      className="blog-article"
      dangerouslySetInnerHTML={{ __html: articleHtml }}
    />
  );
}
