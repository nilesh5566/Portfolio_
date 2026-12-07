// Live LeetCode stats via LeetCode's public GraphQL endpoint, with verified fallback values.
export type LeetCode = {
  live: boolean;
  rating: number;
  badge: string | null;
  topPercentage: number | null;
  globalRanking: number | null;
  contests: number | null;
  solved: { all: number; easy: number; medium: number; hard: number } | null;
  history: { t: number; rating: number; title: string }[]; // attended contests only
};

export const LEETCODE_FALLBACK: LeetCode = {
  live: false, rating: 1869, badge: 'Knight', topPercentage: 5, globalRanking: null, contests: null, solved: null, history: [],
};

const QUERY = `query($u: String!) {
  userContestRanking(username: $u) { rating attendedContestsCount globalRanking topPercentage badge { name } }
  userContestRankingHistory(username: $u) { attended rating contest { title startTime } }
  matchedUser(username: $u) { submitStatsGlobal { acSubmissionNum { difficulty count } } }
}`;

export async function getLeetCode(username: string): Promise<LeetCode> {
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com', 'User-Agent': 'Mozilla/5.0 (portfolio stats)' },
      body: JSON.stringify({ query: QUERY, variables: { u: username } }),
      next: { revalidate: 3600 },
    });
    if (!res.ok) return LEETCODE_FALLBACK;
    const d = (await res.json())?.data;
    const r = d?.userContestRanking;
    if (!r?.rating) return LEETCODE_FALLBACK;
    const ac: { difficulty: string; count: number }[] = d?.matchedUser?.submitStatsGlobal?.acSubmissionNum ?? [];
    const n = (k: string) => ac.find((x) => x.difficulty === k)?.count ?? 0;
    return {
      live: true,
      rating: Math.round(r.rating),
      badge: r.badge?.name ?? null,
      topPercentage: typeof r.topPercentage === 'number' ? r.topPercentage : null,
      globalRanking: r.globalRanking ?? null,
      contests: r.attendedContestsCount ?? null,
      solved: ac.length ? { all: n('All'), easy: n('Easy'), medium: n('Medium'), hard: n('Hard') } : null,
      history: (d?.userContestRankingHistory ?? [])
        .filter((h: { attended: boolean }) => h.attended)
        .map((h: { rating: number; contest: { title: string; startTime: number } }) => ({ t: h.contest.startTime, rating: Math.round(h.rating), title: h.contest.title })),
    };
  } catch {
    return LEETCODE_FALLBACK;
  }
}
