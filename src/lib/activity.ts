// Live GitHub activity: recent pushes (with commit messages) and a contribution calendar.
export type Push = {
  id: string;
  repo: string;
  branch: string;
  at: string;
  sha: string;
  message: string | null;
  url: string;
};
export type Day = { date: string; count: number };
export type Activity = {
  pushes: Push[];
  calendar: Day[]; // oldest first
  calendarSource: 'contributions' | 'events';
  totalContributions: number | null;
  fetchedAt: string;
};

type GhEvent = {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload: { ref?: string; head?: string; commits?: { sha: string; message: string }[] };
};

const gh = (path: string, revalidate: number, init: RequestInit = {}) => {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json', ...(init.headers as Record<string, string>) };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return fetch(`https://api.github.com${path}`, { ...init, headers, next: { revalidate } });
};

// Turn raw events into pushes; works for both server and browser callers.
export function pushesFromEvents(events: GhEvent[]): Push[] {
  return events
    .filter((e) => e.type === 'PushEvent' && e.payload.head)
    .map((e) => ({
      id: e.id,
      repo: e.repo.name,
      branch: (e.payload.ref ?? '').replace('refs/heads/', ''),
      at: e.created_at,
      sha: e.payload.head!,
      message: e.payload.commits?.at(-1)?.message ?? null,
      url: `https://github.com/${e.repo.name}/commit/${e.payload.head}`,
    }));
}

// Weekly-ish heatmap from events when no token is available for the real calendar.
export function calendarFromPushes(pushes: Push[], days = 91): Day[] {
  const counts = new Map<string, number>();
  for (const p of pushes) counts.set(p.at.slice(0, 10), (counts.get(p.at.slice(0, 10)) ?? 0) + 1);
  const out: Day[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    out.push({ date: key, count: counts.get(key) ?? 0 });
  }
  return out;
}

async function contributionCalendar(user: string): Promise<{ days: Day[]; total: number } | null> {
  if (!process.env.GITHUB_TOKEN) return null; // GraphQL needs a token (no scopes required)
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: user } }),
    next: { revalidate: 1800 },
  });
  if (!res.ok) return null;
  const json = await res.json();
  const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) return null;
  const days: Day[] = cal.weeks.flatMap((w: { contributionDays: { date: string; contributionCount: number }[] }) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })),
  );
  return { days, total: cal.totalContributions };
}

export async function getActivity(user: string): Promise<Activity> {
  let pushes: Push[] = [];
  try {
    const res = await gh(`/users/${user}/events/public?per_page=100`, 120);
    if (res.ok) pushes = pushesFromEvents(await res.json());
  } catch {}

  // Push events no longer carry commit messages, so look up the head commit of the latest few.
  await Promise.all(
    pushes.slice(0, 8).map(async (p) => {
      if (p.message) return;
      try {
        const r = await gh(`/repos/${p.repo}/commits/${p.sha}`, 86400); // a commit never changes
        if (r.ok) p.message = (await r.json())?.commit?.message ?? null;
      } catch {}
    }),
  );

  let cal: { days: Day[]; total: number } | null = null;
  try { cal = await contributionCalendar(user); } catch {}

  return {
    pushes,
    calendar: cal ? cal.days : calendarFromPushes(pushes),
    calendarSource: cal ? 'contributions' : 'events',
    totalContributions: cal ? cal.total : null,
    fetchedAt: new Date().toISOString(),
  };
}
