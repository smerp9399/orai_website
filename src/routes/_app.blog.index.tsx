import { createFileRoute, Link } from "@tanstack/react-router";

import { BLOG_POSTS } from "@/lib/blog-posts";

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

function BlogIndex() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-20">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
        Latest updates from the team
      </h1>
      <p className="mt-6 font-pretendard text-lg leading-relaxed text-muted-foreground">
        Our research teams are obsessed with safety and societal impacts of AI models, so that
        artificial intelligence and society can grow together.
      </p>

      <ul className="mt-14 divide-y divide-border border-t border-border">
        {BLOG_POSTS.map((post) => (
          <li key={post.slug} className="py-8">
            <Link
              to={post.href}
              className="block rounded-md outline-none transition-colors hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-start justify-between gap-4">
                <time className="font-pretendard text-xs text-muted-foreground">{post.date}</time>
                <span className="shrink-0 rounded-sm bg-foreground px-1.5 py-px font-display text-[9px] font-semibold text-background">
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
