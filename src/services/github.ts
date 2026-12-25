import { fetchJson } from "./http";

export type ContributionDay = { date: string; count: number; level: number };
export type ContributionYear = { total: number; days: ContributionDay[] };

type ContributionsResponse = {
  total?: { lastYear?: number };
  contributions?: ContributionDay[];
};

// GitHub contribution calendar. jogruber's mirror is public and token-free —
// GitHub's own contributions data is GraphQL-only and needs a PAT, which a
// static frontend can't hold.
export async function getContributions(user: string): Promise<ContributionYear | null> {
  try {
    const { total, contributions } = await fetchJson<ContributionsResponse>(
      `https://github-contributions-api.jogruber.de/v4/${user}?y=last`,
    );
    if (!Array.isArray(contributions)) return null;
    return { total: total?.lastYear ?? 0, days: contributions };
  } catch {
    return null;
  }
}
