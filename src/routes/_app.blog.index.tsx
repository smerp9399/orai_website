import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { BLOG_POSTS, type PostType } from "@/lib/blog-posts";

export const Route = createFileRoute("/_app/blog/")({
  head: () => ({
    meta: [
      { title: "Blog, ORAI" },
      {
        name: "description",
        content: "Latest updates and notes from the ORAI team on responsible AI audits.",
      },
    ],
  }),
  component: BlogIndex,
});

const FILTERS: PostType[] = ["release", "brief", "blog"];

function BlogIndex() {
  const [activeFilter, setActiveFilter] = useState<PostType | null>(null);

  const posts = activeFilter
    ? BLOG_POSTS.filter((post) => post.type === activeFilter)
    : BLOG_POSTS;

  return (
    <div className="mx-auto max-w-3xl px-6 py-20">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
        Latest updates from the team
      </h1>
      <p className="mt-6 font-pretendard text-lg leading-relaxed text-muted-foreground">
        Our research teams are obsessed with safety and societal impacts of AI models, so that
        artificial intelligence and society can grow together.
      </p>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-30">
        {FILTERS.map((filter) => {
          const selected = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(selected ? null : filter)}
              className={`rounded-sm bg-[var(--neon-green)] px-2.5 py-1 font-display text-xs font-semibold lowercase leading-none text-black transition-colors ${
                selected
                  ? "ring-1 ring-[var(--neon-green)]/70 ring-offset-1 ring-offset-background brightness-95"
                  : "opacity-80 hover:opacity-100"
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      <ul className="mt-8 divide-y divide-border border-t border-border">
        {posts.map((post) => (
          <li key={post.slug} className="py-8">
            <Link
              to={post.href}
              className="block rounded-md outline-none transition-colors hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-start justify-between gap-4">
                <time className="font-pretendard text-xs text-muted-foreground">{post.date}</time>
                <span className="shrink-0 rounded-sm bg-foreground px-1 py-0 font-display text-[8px] font-semibold lowercase text-background">
                  {post.type}
                </span>
              </div>
              <h2 className="mt-3 font-pretendard text-xl font-bold tracking-tight md:text-2xl">
                {post.title}
              </h2>
              <p className="mt-2 font-pretendard text-sm leading-relaxed text-muted-foreground md:text-base">
                {post.subtitle}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
