export type Repo = {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  fork: boolean;
  html_url: string;
  homepage: string | null;
  updated_at: string;
};

// Server-side fetch, cached and refreshed hourly (ISR), so new repos appear without a redeploy.
export async function getRepos(user: string): Promise<Repo[]> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const all: Repo[] = [];
  try {
    for (let page = 1; page <= 5; page++) {
      const res = await fetch(
        `https://api.github.com/users/${user}/repos?per_page=100&page=${page}&sort=updated`,
        { headers, next: { revalidate: 3600 } },
      );
      if (!res.ok) break;
      const batch: Repo[] = await res.json();
      all.push(...batch);
      if (batch.length < 100) break;
    }
  } catch {
    // network failure: caller falls back to featured projects
  }
  return all.filter((r) => r.name.toLowerCase() !== user.toLowerCase());
}
