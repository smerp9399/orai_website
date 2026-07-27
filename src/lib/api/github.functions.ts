import { createServerFn } from "@tanstack/react-start";

import { GITHUB_REPO_API_URL } from "../github";

export const getGitHubStars = createServerFn({ method: "GET" }).handler(async () => {
  const response = await fetch(GITHUB_REPO_API_URL, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "orai-website",
    },
  });

  if (!response.ok) {
    return { stars: null as number | null };
  }

  const data = (await response.json()) as { stargazers_count?: number };
  return { stars: data.stargazers_count ?? null };
});
