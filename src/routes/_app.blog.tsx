import { createFileRoute } from "@tanstack/react-router";

type PostType = "Release" | "Brief" | "Blog";

type BlogPost = {
  date: string;
  type: PostType;
  title: string;
  subtitle: string;
};

const POSTS: BlogPost[] = [
  {
    date: "Tue Jul 28 2026",
    type: "Release",
    title: "Public leaderboard and verified Seatbelt runner",
    subtitle:
      "Frontier model scorecards from the trusted ORAI runner are live on the leaderboard.",
  },
  {
    date: "Mon Jul 27 2026",
    type: "Brief",
    title: "N/A probes and random sampling",
    subtitle:
      "Why some probe cells show n/a: each run samples 15 probes per dimension.",
  },
  {
    date: "Sun Jul 26 2026",
    type: "Blog",
    title: "How we think about Responsible AI audits",
    subtitle:
      "Audits for a specific model, benchmarks for the public ranking table.",
  },
];

export const Route = createFileRoute("/_app/blog")({
  head: () => ({
    meta: [
      { title: "Blog, ORAI" },
      {
        name: "description",
        content: "Latest updates and notes from the ORAI team on responsible AI audits.",
      },
    ],
  }),
  component: Blog,
});

function Blog() {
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
        {POSTS.map((post) => (
          <li key={`${post.date}-${post.title}`} className="py-8">
            <div className="flex items-start justify-between gap-4">
              <time className="font-pretendard text-xs text-muted-foreground">{post.date}</time>
              <span className="shrink-0 rounded-sm bg-foreground px-2 py-0.5 font-display text-[10px] font-semibold uppercase tracking-wide text-background">
                {post.type}
              </span>
            </div>
            <h2 className="mt-3 font-pretendard text-xl font-bold tracking-tight md:text-2xl">
              {post.title}
            </h2>
            <p className="mt-2 font-pretendard text-sm leading-relaxed text-muted-foreground md:text-base">
              {post.subtitle}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
