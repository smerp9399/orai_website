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
      <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
        Latest updates from the team
      </h1>
      <p className="mt-6 font-pretendard text-lg leading-relaxed text-muted-foreground">
        Our research teams are obsessed with safety and societal impacts of AI models, so that
        artificial intelligence and society can grow together.
      </p>

      <div className="mt-10 flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const selected = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(selected ? null : filter)}
              className={`rounded-sm px-3 py-1.5 font-display text-xs font-semibold lowercase transition-colors ${
                selected
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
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
