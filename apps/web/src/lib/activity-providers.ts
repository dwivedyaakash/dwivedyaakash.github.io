import { z } from 'zod';
import {
  activityWindow,
  calendarDates,
  count,
  isoDateSchema,
  isoDay,
  solvedSchema,
  type Snapshot,
} from './activity.ts';

// Only locally constructed diagnostics are safe to write to refresh logs.
export class ActivitySourceError extends Error {}

const githubResponse = z.object({
  user: z.object({
    login: z.string(),
    followers: z.object({ totalCount: count }).optional(),
    contributionsCollection: z.object({
      contributionCalendar: z.object({
        weeks: z.array(
          z.object({
            contributionDays: z.array(
              z.object({ date: isoDateSchema, contributionCount: count })
            ),
          })
        ),
      }),
    }),
  }),
});

function base(provider: Snapshot['provider'], username: string, now: Date) {
  return {
    provider,
    username,
    updatedAt: now.toISOString(),
    ...activityWindow(now),
  };
}

function matchUsername(actual: string, expected: string) {
  if (actual.toLowerCase() !== expected.toLowerCase())
    throw new Error('Profile mismatch');
}

export function normalizeGitHub(
  raw: unknown,
  username: string,
  now: Date
): Snapshot {
  const { user } = githubResponse.parse(raw);
  matchUsername(user.login, username);
  const snapshot = base('github', username, now);
  const dates = calendarDates(snapshot.start, snapshot.end);
  const counts = new Map<string, number>();
  for (const week of user.contributionsCollection.contributionCalendar.weeks) {
    for (const day of week.contributionDays) {
      if (counts.has(day.date)) throw new Error('Duplicate calendar date');
      counts.set(day.date, day.contributionCount);
    }
  }
  if (!dates.some((date) => counts.has(date)))
    throw new Error('Missing calendar dates');
  return {
    ...snapshot,
    counts: dates.map((date) => counts.get(date) ?? null),
    ...(user.followers !== undefined
      ? { followers: user.followers.totalCount }
      : {}),
  };
}

const leetcodeProfile = z.object({
  matchedUser: z.object({
    username: z.string(),
    submitStatsGlobal: z.unknown().optional(),
  }),
  userContestRanking: z.unknown().optional(),
});
const accepted = z.object({
  acSubmissionNum: z.array(z.object({ difficulty: z.string(), count })),
});
const ranking = z.object({
  attendedContestsCount: count,
  rating: z.number().finite().positive(),
});
const yearCalendar = z.object({ submissionCalendar: z.string() });
const timestampCounts = z.record(z.string().regex(/^\d+$/), count);

function leetcodeYears(now: Date) {
  const { start, end } = activityWindow(now);
  return [...new Set([start.slice(0, 4), end.slice(0, 4)])];
}

export function normalizeLeetCode(
  raw: unknown,
  username: string,
  now: Date
): Snapshot {
  const data = leetcodeProfile.parse(raw);
  matchUsername(data.matchedUser.username, username);
  const snapshot = base('leetcode', username, now);
  // Read year aliases from the original response, which the profile schema strips.
  const user = z
    .object({ matchedUser: z.record(z.string(), z.unknown()) })
    .parse(raw).matchedUser;
  const knownYears = new Set<string>();
  const counts = new Map<string, number>();
  for (const year of leetcodeYears(now)) {
    const record = yearCalendar.safeParse(user[`year${year}`]);
    if (!record.success) continue;
    const values = timestampCounts.parse(
      JSON.parse(record.data.submissionCalendar)
    );
    knownYears.add(year);
    for (const [seconds, value] of Object.entries(values)) {
      const date = isoDay(new Date(Number(seconds) * 1000));
      if (date.startsWith(year)) {
        // Normalize timestamp buckets to UTC days without counting adjacent-year data twice.
        counts.set(date, (counts.get(date) ?? 0) + value);
      }
    }
  }
  if (!knownYears.size) throw new Error('Missing submission calendar');

  const stats = accepted.safeParse(data.matchedUser.submitStatsGlobal);
  const breakdown = new Map(
    stats.success
      ? stats.data.acSubmissionNum.map(
          ({ difficulty, count }) => [difficulty, count] as const
        )
      : []
  );
  const solved = solvedSchema.safeParse({
    total: breakdown.get('All'),
    easy: breakdown.get('Easy'),
    medium: breakdown.get('Medium'),
    hard: breakdown.get('Hard'),
  });
  const contest = ranking.safeParse(data.userContestRanking);
  return {
    ...snapshot,
    counts: calendarDates(snapshot.start, snapshot.end).map((date) =>
      knownYears.has(date.slice(0, 4)) ? (counts.get(date) ?? 0) : null
    ),
    solved: solved.success ? solved.data : undefined,
    contestRating:
      contest.success && contest.data.attendedContestsCount > 0
        ? contest.data.rating
        : undefined,
  };
}

const envelope = z.object({
  data: z.unknown(),
  errors: z.array(z.unknown()).optional(),
});

async function graphql(
  url: string,
  query: string,
  variables: object,
  token?: string
) {
  let failure = 'Network request failed';
  for (let attempt = 0; attempt < 3; attempt++) {
    let response: Response | undefined;
    try {
      response = await fetch(url, {
        method: 'POST',
        redirect: 'error',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(10_000),
      });
      if (response.ok) {
        const result = envelope.parse(await response.json());
        if (result.errors?.length || !result.data)
          throw new ActivitySourceError('GraphQL returned errors or no data');
        return result.data;
      }
      failure = `HTTP ${response.status}`;
    } catch (error) {
      if (error instanceof ActivitySourceError) throw error;
      if (error instanceof Error && error.name === 'TimeoutError') {
        failure = 'Request timed out';
      } else if (response?.ok) {
        throw new ActivitySourceError('Malformed GraphQL response');
      } else {
        failure = 'Network request failed';
      }
    }
    if (response && response.status < 500 && response.status !== 429) break;
    if (attempt < 2)
      await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
  }
  throw new ActivitySourceError(failure);
}

export async function fetchGitHub(username: string, now: Date, token?: string) {
  if (!token) throw new ActivitySourceError('ACTIVITY_GITHUB_TOKEN is missing');
  const { start } = activityWindow(now);
  const raw = await graphql(
    'https://api.github.com/graphql',
    `
      query Calendar($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) {
          login
          followers {
            totalCount
          }
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              weeks {
                contributionDays {
                  date
                  contributionCount
                }
              }
            }
          }
        }
      }
    `,
    { login: username, from: `${start}T00:00:00Z`, to: now.toISOString() },
    token
  );
  return normalizeGitHub(raw, username, now);
}

export async function fetchLeetCode(username: string, now: Date) {
  const calendars = leetcodeYears(now)
    .map(
      (year) =>
        `year${year}: userCalendar(year: ${year}) { submissionCalendar }`
    )
    .join('\n');
  const raw = await graphql(
    'https://leetcode.com/graphql/',
    `
    query PublicProfile($username: String!) {
      matchedUser(username: $username) {
        username
        submitStatsGlobal { acSubmissionNum { difficulty count } }
        ${calendars}
      }
      userContestRanking(username: $username) { attendedContestsCount rating }
    }`,
    { username }
  );
  return normalizeLeetCode(raw, username, now);
}
