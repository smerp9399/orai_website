import { createFileRoute } from "@tanstack/react-router";

type PostType = "Release" | "Brief" | "Blog";

type Post = {
  date: string;
  type: PostType;
  title: string;
  subtitle: string;
};

const posts: Post[] = [
  {
    date: "Tue Jul 22 2026",
    type: "Release",
    title: "ORAI audit platform 1.2",
    subtitle: "Faster probe runs, clearer evidence packs, and tighter review workflows.",
  },
  {
    date: "Thu Jul 10 2026",
    type: "Brief",
    title: "What we look for in sociotechnical risk",
    subtitle: "A short note on how our teams frame safety findings for product and policy readers.",
  },
  {
    date: "Sun Jun 28 2026",
    type: "Blog",
    title: "Field notes from the first public leaderboard",
    subtitle: "How we scored models, what surprised us, and what we are measuring next.",
  },
];

export const Route = createFileRoute("/_app/blog")({
  head: () => ({
    meta: [
      { title: "Blog, ORAI" },
      {
        name: "description",
        content:
          "Latest updates and notes from the orai team on AI safety and societal impact.",
      },
    ],
  }),
  component: Blog,
});

function Blog() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-20">
      <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
        Latest updates and notes from the orai team
      </h1>
      <p className="mt-6 font-pretendard text-lg leading-relaxed text-muted-foreground">
        Our research teams are obsessed with safety and societal impacts of AI
        models, so that artificial intelligence and society can grow together.
      </p>

      <ul className="mt-14 border-t border-border">
        {posts.map((post) => (
          <li key={post.title} className="border-b border-border py-8">
            <div className="flex items-center justify-between gap-4">
              <time className="font-mono text-xs text-muted-foreground">
                {post.date}
              </time>
              <span className="bg-foreground px-2 py-0.5 font-mono text-xs text-background">
                {post.type}
              </span>
            </div>
            <h2 className="mt-4 font-mono text-2xl font-bold tracking-tight md:text-3xl">
              {post.title}
            </h2>
            <p className="mt-2 font-mono text-sm text-muted-foreground md:text-base">
              {post.subtitle}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
