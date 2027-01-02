// Loaded only by the refresh-process regression. Every provider request is mocked.
import assert from 'node:assert/strict';

const { QA_ACTIVITY_DATE: clock, QA_ACTIVITY_MODE: mode } = process.env;
const RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...args) {
    super(...(args.length ? args : [clock]));
  }
  static now() {
    return RealDate.parse(clock);
  }
};

globalThis.fetch = async (url, { body }) => {
  const { query, variables } = JSON.parse(body);
  const day = new Date().toISOString().slice(0, 10);

  if (url === 'https://api.github.com/graphql') {
    assert.equal(variables.login, 'dwivedyaakash');
    if (mode === 'fail') return new Response(null, { status: 401 });
    const contributionDays = [];
    for (
      let date = Date.parse(variables.from);
      date <= Date.parse(variables.to);
      date += 86_400_000
    ) {
      const iso = new Date(date).toISOString().slice(0, 10);
      if (mode !== 'partial' || iso === day) {
        contributionDays.push({
          date: iso,
          contributionCount: iso === day ? 3 : 0,
        });
      }
    }
    return Response.json({
      data: {
        user: {
          login: variables.login,
          contributionsCollection: {
            contributionCalendar: { weeks: [{ contributionDays }] },
          },
        },
      },
    });
  }

  assert.equal(url, 'https://leetcode.com/graphql/');
  assert.equal(variables.username, 'dwivedyaakash');
  if (mode === 'fail' || mode === 'recover-github') {
    // Deliberately include a canary in an upstream error to verify it never reaches logs.
    return Response.json({
      errors: [{ message: process.env.ACTIVITY_GITHUB_TOKEN }],
    });
  }
  const matchedUser = { username: variables.username };
  for (const [, year] of query.matchAll(/year(\d+):/g)) {
    if (mode !== 'partial' || day.startsWith(year)) {
      // A returned empty year is verified zero, unlike an omitted year.
      matchedUser[`year${year}`] = { submissionCalendar: '{}' };
    }
  }
  return Response.json({ data: { matchedUser } });
};
